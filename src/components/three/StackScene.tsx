import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { subscribeTilt, tilt } from "../../lib/deviceTilt";
import { STACK_LAYERS, WebGLUnavailableError, type SpinState } from "./layers";

// Touch screens have no hovering pointer to lean towards: the stack follows the phone's tilt instead.
const TOUCH = typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

// ──────────────────────────────────────────────────────────────────────
// "The Stack": four plates (Interface → Intelligence → Logic → Data) that read
// both as a full-stack architecture and as layers of a neural network.
// Signals travel upward between nodes. Everything is procedural — no model
// files or HDR downloads — and only three.js + react-three-fiber are used
// (no helper library), which keeps this lazy-loaded chunk as small as possible.
// ──────────────────────────────────────────────────────────────────────

const PLATE = 2.7;
const THICK = 0.08;
const BASE_GAP = 0.8;
const GRID = 4;
const NODES_PER_PLATE = GRID * GRID;
const LINKS_PER_GAP = 7;
const INTRO_SECONDS = 2.2;
const INTRO_SPREAD = 0.95; // extra gap between plates at the start of the intro
const INTRO_TURN = 1.9; // extra rotation (radians) at the start of the intro
const INTRO_SHRINK = 0.14;

const BLUE = new THREE.Color("#5f93ff");
const VIOLET = new THREE.Color("#a48cff");

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const plateBaseY = (i: number, gap: number) => (1.5 - i) * gap;

interface SceneProps {
  active: number | null;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  reduced: boolean;
  small: boolean;
  spin: MutableRefObject<SpinState>;
}

const TURN = Math.PI * 2;

function Stack({ active, onHover, onSelect, reduced, small, spin }: SceneProps) {
  const group = useRef<THREE.Group>(null!);
  const plates = useRef<(THREE.Group | null)[]>([]);
  const nodes = useRef<THREE.InstancedMesh>(null!);
  const pulses = useRef<THREE.InstancedMesh>(null!);
  const linkGeo = useRef<THREE.BufferGeometry>(null!);
  const pressAt = useRef<{ x: number; y: number } | null>(null);
  const invalidate = useThree((s) => s.invalidate);

  // Node layout on a plate (local x/z), shared by every plate.
  const layout = useMemo(() => {
    const out: [number, number][] = [];
    const span = PLATE * 0.6;
    const step = span / (GRID - 1);
    for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) out.push([-span / 2 + i * step, -span / 2 + j * step]);
    return out;
  }, []);

  // Connections between adjacent plates, each with its own signal pulse.
  const links = useMemo(() => {
    const rnd = seeded(11);
    const list: { upper: number; a: number; b: number; phase: number; speed: number }[] = [];
    for (let upper = 0; upper < STACK_LAYERS.length - 1; upper++) {
      for (let k = 0; k < LINKS_PER_GAP; k++) {
        list.push({
          upper,
          a: Math.floor(rnd() * NODES_PER_PLATE),
          b: Math.floor(rnd() * NODES_PER_PLATE),
          phase: rnd(),
          speed: 0.22 + rnd() * 0.3,
        });
      }
    }
    return list;
  }, []);

  // One rounded-plate geometry and its outline, shared by all four plates.
  const plateGeo = useMemo(() => new RoundedBoxGeometry(PLATE, THICK, PLATE, 3, 0.035), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(plateGeo, 20), [plateGeo]);
  useEffect(
    () => () => {
      plateGeo.dispose();
      edgeGeo.dispose();
    },
    [plateGeo, edgeGeo],
  );

  const linkPositions = useMemo(() => new Float32Array(links.length * 2 * 3), [links]);
  // Intro: the plates start spread apart and turned, then spin and settle into the stack.
  // Frames only start after the shaders are compiled, i.e. when the scene fades in.
  const intro = useRef(reduced ? 1 : 0);
  const plateY = useRef(STACK_LAYERS.map((_, i) => plateBaseY(i, BASE_GAP + (reduced ? 0 : INTRO_SPREAD))));
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  // Create the per-instance colour buffer up front, so shaders compiled before the
  // first frame already include instance colours (otherwise a new variant compiles on frame 1).
  useLayoutEffect(() => {
    nodes.current.setColorAt(0, BLUE);
  }, []);

  // In reduced-motion mode the canvas renders on demand; re-render on hover changes.
  useEffect(() => {
    invalidate();
  }, [active, invalidate]);

  useFrame((state, delta) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const k = reduced ? 1 : 1 - Math.pow(0.001, delta); // frame-rate independent smoothing

    // Load intro (ease-out cubic over INTRO_SECONDS; the first delta is clamped).
    if (intro.current < 1) intro.current = Math.min(1, intro.current + Math.min(delta, 1 / 30) / INTRO_SECONDS);
    const away = 1 - (1 - Math.pow(1 - intro.current, 3)); // 1 → 0

    // Scroll "explode": plates separate slightly as the hero scrolls away.
    const explode = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
    const gap = BASE_GAP + explode * 0.45 + away * INTRO_SPREAD;

    // Drag-to-spin: inertia after release, then a slow return to the resting angle
    // (nearest full turn) so the stack lines up with its legend again.
    const s = spin.current;
    if (!s.dragging) {
      s.offset += s.velocity * delta;
      s.velocity *= Math.pow(0.04, delta);
      if (Math.abs(s.velocity) < 0.05) {
        s.velocity = 0;
        const rest = Math.round(s.offset / TURN) * TURN;
        s.offset += (rest - s.offset) * (1 - Math.pow(0.35, delta));
      }
    }

    const g = group.current;
    // The pointer is measured from the canvas, so it goes past ±1 over the text column; clamp it.
    // On touch screens the phone's tilt stands in for the pointer (0 where there's no sensor).
    const px = reduced ? 0 : TOUCH ? tilt.x * 1.2 : THREE.MathUtils.clamp(state.pointer.x, -1.25, 1.25);
    const py = reduced ? 0 : TOUCH ? tilt.y * 1.6 : THREE.MathUtils.clamp(state.pointer.y, -1.25, 1.25);
    const targetRotY = -0.62 + s.offset + px * 0.28 + Math.sin(t * 0.22) * 0.1 + explode * 0.5 + away * INTRO_TURN;
    const targetRotX = py * -0.07;
    g.rotation.y += (targetRotY - g.rotation.y) * k;
    g.rotation.x += (targetRotX - g.rotation.x) * k;
    g.position.y = Math.sin(t * 0.6) * 0.04;
    g.scale.setScalar(1 - away * INTRO_SHRINK);

    // Plates
    for (let i = 0; i < STACK_LAYERS.length; i++) {
      const target = plateBaseY(i, gap) + (active === i ? 0.16 : 0) + Math.sin(t * 0.8 + i * 1.3) * 0.025;
      plateY.current[i] += (target - plateY.current[i]) * k;
      const p = plates.current[i];
      if (p) p.position.y = plateY.current[i];
    }

    // Nodes (sit just above each plate's top face)
    for (let i = 0; i < STACK_LAYERS.length; i++) {
      const y = plateY.current[i] + THICK / 2 + 0.035;
      const base = i === 1 ? VIOLET : BLUE;
      for (let n = 0; n < NODES_PER_PLATE; n++) {
        const idx = i * NODES_PER_PLATE + n;
        const [x, z] = layout[n];
        tmp.position.set(x, y, z);
        const s = active === i ? 1.25 : 1;
        tmp.scale.setScalar(s);
        tmp.updateMatrix();
        nodes.current.setMatrixAt(idx, tmp.matrix);
        const pulse = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(t * 1.7 + n * 0.9 + i * 2.1);
        const boost = active === null ? 1 : active === i ? 1.6 : 0.55;
        color.copy(base).multiplyScalar(pulse * boost * 1.6);
        nodes.current.setColorAt(idx, color);
      }
    }
    nodes.current.instanceMatrix.needsUpdate = true;
    if (nodes.current.instanceColor) nodes.current.instanceColor.needsUpdate = true;

    // Connection lines + travelling pulses (data flows upward)
    links.forEach((l, li) => {
      const lower = l.upper + 1;
      const [ax, az] = layout[l.a];
      const [bx, bz] = layout[l.b];
      const ay = plateY.current[lower] + THICK / 2 + 0.035;
      const by = plateY.current[l.upper] - THICK / 2 - 0.01;
      linkPositions.set([ax, ay, az, bx, by, bz], li * 6);

      const f = reduced ? 0.5 : (l.phase + t * l.speed) % 1;
      tmp.position.set(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f);
      tmp.scale.setScalar(Math.max(0.0001, Math.sin(Math.PI * f)) * (reduced ? 0.6 : 1));
      tmp.updateMatrix();
      pulses.current.setMatrixAt(li, tmp.matrix);
    });
    pulses.current.instanceMatrix.needsUpdate = true;
    const attr = linkGeo.current.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) attr.needsUpdate = true;
  });

  const setCursor = (c: string) => {
    document.body.style.cursor = c;
  };

  return (
    <group ref={group} rotation={[0, -0.62 + (reduced ? 0 : INTRO_TURN), 0]} scale={reduced ? 1 : 1 - INTRO_SHRINK}>
      {STACK_LAYERS.map((layer, i) => {
        const glass = i % 2 === 0;
        const isActive = active === i;
        return (
          <group
            key={layer.id}
            ref={(el) => {
              plates.current[i] = el;
            }}
            position={[0, plateBaseY(i, BASE_GAP), 0]}
          >
            <mesh
              geometry={plateGeo}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHover(i);
                setCursor("pointer");
              }}
              onPointerOut={() => {
                onHover(null);
                setCursor("");
              }}
              // Select on release rather than onClick: a click needs the same plate under the
              // pointer at press and release, which fails near edges while the stack is moving.
              onPointerDown={(e) => {
                pressAt.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerUp={(e) => {
                const p = pressAt.current;
                pressAt.current = null;
                // ignore the release that ends a drag-to-spin gesture
                if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) return;
                e.stopPropagation();
                onSelect(i);
              }}
            >
              {glass && !small ? (
                <meshPhysicalMaterial
                  color="#b8c9f2"
                  metalness={0}
                  roughness={0.22}
                  transmission={1}
                  thickness={0.9}
                  ior={1.4}
                  attenuationColor="#7fa6ff"
                  attenuationDistance={2.4}
                  envMapIntensity={0.75}
                />
              ) : glass ? (
                <meshPhysicalMaterial color="#9db4e6" metalness={0.3} roughness={0.2} transparent opacity={0.36} envMapIntensity={0.75} />
              ) : (
                <meshPhysicalMaterial color="#1d222b" metalness={1} roughness={0.24} clearcoat={1} clearcoatRoughness={0.18} envMapIntensity={1.15} />
              )}
              {/* outline; excluded from raycasting so only the plate itself reacts to the pointer */}
              <lineSegments geometry={edgeGeo} raycast={() => null}>
                <lineBasicMaterial color={isActive ? layer.color : "#3d7bff"} transparent opacity={isActive ? 0.95 : 0.32} />
              </lineSegments>
            </mesh>
          </group>
        );
      })}

      <instancedMesh ref={nodes} args={[undefined, undefined, STACK_LAYERS.length * NODES_PER_PLATE]} frustumCulled={false}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={linkGeo}>
          <bufferAttribute attach="attributes-position" args={[linkPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#5f93ff" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>

      <instancedMesh ref={pulses} args={[undefined, undefined, links.length]} frustumCulled={false}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#c3b4ff" toneMapped={false} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const rnd = seeded(3);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rnd() - 0.5) * 11;
      arr[i * 3 + 1] = (rnd() - 0.5) * 7;
      arr[i * 3 + 2] = (rnd() - 0.5) * 8 - 1;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!reduced) ref.current.rotation.y += delta * 0.015;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#8fb3ff" transparent opacity={0.5} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function FloorGrid() {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(12, 24, "#3d7bff", "#ffffff");
    const mats = Array.isArray(g.material) ? g.material : [g.material];
    mats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.06;
      m.depthWrite = false;
    });
    return g;
  }, []);
  return <primitive object={grid} position={[0, -2.15, 0]} />;
}

/**
 * Studio lighting for reflections: a few emissive panels (a narrow white key strip,
 * blue and violet side panels, a ring) rendered once into a prefiltered environment
 * map. Panels face the origin. Equivalent to a "lightformer" setup, without HDR files.
 */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const env = new THREE.Scene();
    const plane = new THREE.PlaneGeometry(1, 1);
    const ring = new THREE.RingGeometry(0.25, 0.5, 64);
    const panels: { geo: THREE.BufferGeometry; color: string; intensity: number; pos: [number, number, number]; scale: [number, number, number] }[] = [
      // narrow key strip: reads as a moving highlight on the top faces instead of washing them out
      { geo: plane, color: "#ffffff", intensity: 1.6, pos: [0, 5, -4], scale: [10, 0.7, 1] },
      { geo: plane, color: "#5f93ff", intensity: 1.8, pos: [-5, 1, 2], scale: [8, 1.4, 1] },
      { geo: plane, color: "#a48cff", intensity: 1.5, pos: [5, -0.5, 1], scale: [8, 1.2, 1] },
      { geo: ring, color: "#ffffff", intensity: 1.2, pos: [0, 2, 6], scale: [2.2, 2.2, 2.2] },
    ];
    const materials = panels.map((p) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color).multiplyScalar(p.intensity), side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(p.geo, mat);
      mesh.position.set(...p.pos);
      mesh.scale.set(...p.scale);
      mesh.lookAt(0, 0, 0);
      env.add(mesh);
      return mat;
    });

    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(env, 0, 0.1, 100);
    scene.environment = target.texture;
    invalidate();

    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      plane.dispose();
      ring.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [gl, scene, invalidate]);

  return null;
}

/**
 * Compiles every shader before the first frame with `compileAsync`, which uses
 * KHR_parallel_shader_compile where available, so the GPU compiles in the
 * background instead of the first render blocking the main thread.
 */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let cancelled = false;
    // Error checking reads shader logs synchronously on first use and stalls the main
    // thread until the driver finishes; keep it for development only.
    gl.debug.checkShaderErrors = import.meta.env.DEV;
    // The transmission (glass) pass re-renders opaque objects into an offscreen target,
    // which uses different shader variants (linear output, no tone mapping): compile those too.
    const offscreen = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    gl.setRenderTarget(offscreen);
    const passVariants = gl.compileAsync(scene, camera);
    gl.setRenderTarget(null);
    const screenVariants = gl.compileAsync(scene, camera);
    Promise.all([passVariants, screenVariants])
      .catch(() => undefined) // compiling lazily on first render is the fallback
      .then(async () => {
        offscreen.dispose();
        // First use of a program reads back all of its uniforms and attributes — each a
        // synchronous round-trip to the GPU process. Do it one program per task so the
        // first frame doesn't do all of it in one long main-thread block.
        for (const program of gl.info.programs ?? []) {
          if (cancelled) return;
          await new Promise((r) => setTimeout(r, 0));
          program.getUniforms();
          program.getAttributes();
        }
        if (!cancelled) done.current();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);
  return null;
}

/**
 * The camera is framed for a box about as wide as it is tall. On desktops the hero puts the
 * photo beside the stack, so its box is narrower than that: zoom out until the stack fits
 * the width instead of being cut off at the sides. Wider boxes keep the original framing.
 */
const FIT_ASPECT = 0.82;
function FitToWidth() {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    if (!width || !height) return;
    const zoom = Math.min(1, width / height / FIT_ASPECT);
    if (Math.abs(camera.zoom - zoom) < 0.001) return;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, height, invalidate]);
  return null;
}

export interface StackSceneProps extends SceneProps {
  frameloop: "always" | "never" | "demand";
  onReady: () => void;
  eventSource?: HTMLElement;
}

export default function StackScene({ frameloop, onReady, eventSource, ...scene }: StackSceneProps) {
  const [compiled, setCompiled] = useState(false);
  // the tilt sensor runs only while the scene is on screen and animating
  const live = compiled && frameloop === "always";
  useEffect(() => (TOUCH && live ? subscribeTilt(() => {}) : undefined), [live]);
  const handleCompiled = () => {
    setCompiled(true);
    onReady();
  };

  return (
    <Canvas
      frameloop={compiled ? frameloop : "never"}
      dpr={[1, scene.small ? 1.5 : 1.75]}
      camera={{ position: [5.4, 3.1, 6.4], fov: 30, near: 0.1, far: 60 }}
      gl={({ canvas }) => {
        // Ask for the context ourselves first: if WebGL 2 is unavailable we fail quietly
        // (no three.js console errors) and the SVG illustration stays in place.
        const attributes = { antialias: true, alpha: true, powerPreference: "default" as const };
        const context = (canvas as HTMLCanvasElement).getContext("webgl2", attributes) as WebGL2RenderingContext | null;
        if (!context) throw new WebGLUnavailableError();
        return new THREE.WebGLRenderer({ canvas, context, ...attributes });
      }}
      eventSource={eventSource}
      onCreated={({ camera, gl, setEvents }) => {
        camera.lookAt(0, -0.1, 0);
        // Events come from the whole page (so the stack can follow the pointer anywhere in
        // the hero), but the canvas is not full-screen: measure the pointer from the canvas's
        // own position. (The built-in eventPrefix="client" assumes a canvas at the top-left
        // of the viewport, which made raycasts miss the plates.)
        setEvents({
          compute: (event, state) => {
            const r = gl.domElement.getBoundingClientRect();
            state.pointer.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
            state.raycaster.setFromCamera(state.pointer, state.camera);
          },
        });
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      <StudioEnvironment />
      <Stack {...scene} />
      <Particles count={scene.small ? 110 : 240} reduced={scene.reduced} />
      <FloorGrid />
      <FitToWidth />
      <Precompile onDone={handleCompiled} />
    </Canvas>
  );
}
