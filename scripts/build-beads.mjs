// Builds public/beads/*.json: every sculpture as a list of beads with baked soft shadows.
// Run after changing a sculpture:  node scripts/build-beads.mjs
// Doing this here, not in the visitor's browser, is what keeps the page from freezing on load.
import { mkdirSync, writeFileSync } from "node:fs";

/* ---------- Sculptures: signed-distance parts as [shape, colour] ---------- */
const { hypot, abs, min, max, sin, cos, PI, sqrt } = Math;
const box = (cx, cy, cz, hx, hy, hz, r) => (x, y, z) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
const ball = (cx, cy, cz, r) => (x, y, z) => hypot(x - cx, y - cy, z - cz) - r;
const cap = (a, b, r, r2 = r) => { const d = b.map((v, i) => v - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = min(1, max(0, (px * d[0] + py * d[1] + pz * d[2]) / l)); return hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - (r + (r2 - r) * t); }; };
const disc = (ax, cx, cy, cz, r, h) => (x, y, z) => { const p = [x - cx, y - cy, z - cz], a = p.splice(ax, 1)[0]; return max(hypot(...p) - r, abs(a) - h); };
const torus = (cx, cy, cz, R, r) => (x, y, z) => hypot(hypot(x - cx, y - cy) - R, z - cz) - r;
/* turn a part by `yaw`, then lean its top towards the viewer by `a` */
const tip = (f, a, yaw) => (x, y, z) => { const v = y * cos(a) + z * sin(a), w = z * cos(a) - y * sin(a); return f(x * cos(yaw) - w * sin(yaw), v, x * sin(yaw) + w * cos(yaw)); };
const line = (pts, z, r) => pts.slice(1).map((p, i) => cap([...pts[i], z], [...p, z], r));
const C = { ink: '#1b1930', white: '#fff8ea', blue: '#2a55ff', sun: '#ffc21f', coral: '#ff5a3c', green: '#23a455', lime: '#a4e06a', gold: '#ffb400', sky: '#6cc4ff', rust: '#9a4a1c', kraft: '#d99a52', pink: '#ff8fb3', teal: '#14b8a0' };
const S = {
  robot: () => [
    [box(0, .5, 0, 1.12, .82, .72, .38), C.blue], [box(0, .5, .66, .86, .56, .2, .18), C.ink],
    [cap([-.38, .52, .86], [-.38, .7, .86], .15), 'eye'], [cap([.38, .52, .86], [.38, .7, .86], .15), 'eye'],
    ...line([[-.26, .24], [-.13, .15], [.13, .15], [.26, .24]], .86, .065).map(f => [f, C.coral]),
    [disc(0, 1.16, .5, 0, .34, .14), C.sun], [disc(0, -1.16, .5, 0, .34, .14), C.sun],
    [cap([0, 1.3, 0], [0, 1.58, 0], .07), C.white], [ball(0, 1.7, 0, .18), C.coral],
    [cap([0, -.3, 0], [0, -.5, 0], .3), C.ink], [box(0, -1.05, 0, .78, .58, .5, .3), C.white],
    [disc(2, 0, -.98, .46, .22, .14), C.coral],
    [cap([.88, -.75, 0], [1.38, -.3, .15], .17), C.blue], [ball(1.45, -.16, .18, .24), C.sun],
    [cap([-.88, -.75, 0], [-1.15, -1.35, .12], .17), C.blue], [ball(-1.17, -1.46, .14, .24), C.sun]],
  ring: () => [[(x, y, z) => hypot(hypot(x, y / 1.16) - 1.42, z) - .24, (x, y) => [C.sun, C.coral, C.white, C.sky][Math.floor((Math.atan2(y, x) + PI) / PI * 6) % 4]]],
  leaf: () => [
    [(x, y, z) => { const u = (y + 1.25) / 2.85; if (u < 0 || u > 1) return 1; const w = 1.06 * sin(PI * u ** .72); return max(abs(x) - w, abs(z + x * x * .32 - .2 + y * y * .12) - .13) * .9; },
      (x, y) => hypot(x - .42, y - .42) < .2 || hypot(x + .4, y + .3) < .16 ? C.rust : abs(x) < .075 || abs(((y - abs(x) * .75) * 2.3 % 1 + 1) % 1 - .5) < .1 ? C.lime : C.green],
    [cap([0, -1.15, .04], [.22, -1.75, .2], .09), C.lime]],
  car: () => [
    [box(0, -.45, 0, 1.6, .36, .74, .2), C.white], [box(-.08, .08, 0, .92, .42, .62, .22), C.white],
    [box(-.08, .1, 0, .74, .24, .69, .1), C.ink], [box(-.08, .1, 0, .99, .24, .5, .1), C.ink],
    [box(0, -.5, 0, 1.66, .1, .79, .08), C.green],
    ...[-.92, .92].flatMap(x => [.66, -.66].flatMap(z => [[disc(2, x, -.8, z, .37, .17), C.ink], [disc(2, x, -.8, z * 1.22, .17, .12), C.sun]])),
    ...[.45, -.45].flatMap(z => [[ball(1.6, -.32, z, .14), C.sun], [ball(-1.6, -.32, z, .12), C.coral]]),
    [ball(-.08, 1.42, 0, .36), (x, y, z) => hypot(x + .08, y - 1.42) < .17 ? C.white : C.coral], [cap([-.08, 1.25, 0], [-.08, .75, 0], .27, .04), C.coral]],
  coin: () => { const g = [[[-.58, .82], [.6, .82]], [[-.58, .4], [.6, .4]], [[-.2, .82], [.12, .76], [.28, .58], [.28, .32], [.12, .1], [-.2, .02], [-.56, .02]], [[-.36, .02], [.42, -.86]]];
    return [[disc(2, 0, 0, 0, 1.42, .17), C.sun], [torus(0, 0, 0, 1.45, .24), C.gold], ...[.24, -.24].flatMap(z => g.flatMap(l => line(l, z, .125)).map(f => [f, '#0b5a40']))]; },
  mic: () => [
    [ball(0, .9, 0, .74), (x, y) => abs(y - .9) < .1 ? C.sun : C.white], [disc(1, 0, .16, 0, .46, .12), C.sun],
    [cap([0, 0, 0], [0, -1.5, 0], .36, .24), C.ink], [ball(0, -.35, .34, .13), C.sun],
    ...[1, -1].flatMap(s => [1.12, 1.5].flatMap(R => { const p = [-.5, -.25, 0, .25, .5].map(a => [s * R * cos(a), .9 + R * sin(a)]); return line(p, 0, .075); })).map(f => [f, C.blue])],
  watch: () => [
    [disc(2, 0, -.2, 0, 1.26, .2), (x, y, z) => { const a = Math.atan2(y + .2, x), r = hypot(x, y + .2); return r > .92 && r < 1.12 && abs(((a / PI * 6) % 1 + 1.5) % 1 - .5) < .13 ? C.ink : C.white; }],
    [torus(0, -.2, 0, 1.32, .23), C.coral], [cap([0, 1.25, 0], [0, 1.42, 0], .14), C.ink], [box(0, 1.55, 0, .32, .15, .25, .1), C.sun],
    [cap([.98, .82, 0], [1.12, .96, 0], .15), C.ink],
    ...[.26, -.26].flatMap(z => [[cap([0, -.2, z], [0, .55, z], .085), C.blue], [cap([0, -.2, z], [.45, -.45, z], .085), C.blue], [ball(0, -.2, z, .16), C.coral]])],
  boxes: () => [[-.76, -.88, .1, C.kraft, C.coral], [.76, -.88, -.05, C.sun, C.ink], [-.05, .52, 0, C.white, C.blue]].flatMap(([x, y, z, c, t]) => [[box(x, y, z, .7, .66, .66, .07), c], [box(x, y, z, .15, .71, .71, .03), t]]),
  code: () => [...line([[-.85, .8], [-1.6, 0], [-.85, -.8]], 0, .23).map(f => [f, C.blue]), ...line([[.85, .8], [1.6, 0], [.85, -.8]], 0, .23).map(f => [f, C.coral]), [cap([-.32, -1.1, 0], [.32, 1.1, 0], .23), C.sun]],
  rocket: () => [
    [(x, y, z) => { const u = (y + .85) / 2.55; if (u < 0 || u > 1) return 1; return hypot(x, z) - .62 * (u < .45 ? .8 + .2 * sin(u / .45 * PI / 2) : sqrt(max(0, 1 - ((u - .45) / .55) ** 2.2))); }, (x, y) => y > .95 ? C.coral : y < -.68 ? C.ink : C.white],
    [torus(0, .42, .5, .25, .1), C.sun], [disc(2, 0, .42, .5, .2, .09), C.sky],
    ...[0, 1, 2, 3].map(i => { const a = i * PI / 2 + PI / 4, X = cos(a), Z = sin(a); return [(x, y, z) => { const r = x * X + z * Z, s = -x * Z + z * X; return max(abs(s) - .09, r - 1.12, .4 - r, y - (.12 - (r - .4) * 1.1), -.95 - (r - .4) * .35 - y); }, C.coral]; }),
    [cap([0, -1, 0], [0, -1.6, 0], .34, .06), (x, y) => y > -1.25 ? C.sun : C.coral]],
  /* graduation cap, tipped towards the viewer so the board shows */
  grad: () => [[box(0, .42, 0, 1.3, .1, 1.3, .04), C.blue], [disc(1, 0, -.12, 0, .8, .5), C.white], [disc(1, 0, -.5, 0, .84, .14), C.coral],
    [ball(0, .56, 0, .15), C.sun], [cap([0, .57, 0], [1.24, .57, 1.24], .06), C.sun], [cap([1.33, .5, 1.33], [1.33, -.3, 1.33], .07), C.sun], [cap([1.33, -.35, 1.33], [1.33, -.75, 1.33], .11, .17), C.sun]]
    .map(([f, c]) => [tip(f, .55, -.62), c]),
  branch: () => [...line([[-.7, -1.6], [-.7, 1.6]], 0, .13).map(f => [f, C.blue]), ...line([[-.7, -1], [.75, -.3], [.75, .5], [-.7, 1.1]], 0, .13).map(f => [f, C.coral]),
    ...[[-.7, -1.5], [-.7, -.05], [-.7, 1.5]].map(([x, y]) => [ball(x, y, 0, .34), C.blue]), ...[[.75, -.3], [.75, .5]].map(([x, y]) => [ball(x, y, 0, .34), C.coral])]
};

/* Resting yaw and roll of each sculpture. Keep in step with `view` in landing/index.html. */
const VIEW = { robot: [-.22, 0], ring: [0, 0], leaf: [-.45, -.12], car: [-.62, .1], coin: [-.42, 0], mic: [-.25, -.24], watch: [-.38, 0], boxes: [-.55, .12], code: [-.35, 0], rocket: [.35, -.32], grad: [0, 0], branch: [-.4, 0] };
const COUNT = 4300, LIGHT = [-4, 7, 7].map(v => v / Math.hypot(4, 7, 7)), LIM = 2;

const dirs = Array.from({ length: 40 }, (_, i) => { const y = 1 - (i + .5) / 20, r = sqrt(1 - y * y), a = i * 2.39996; return [cos(a) * r, y, sin(a) * r]; });
const chr = n => String.fromCharCode(n + 40 + (n + 40 >= 92 ? 1 : 0)); // printable, never a quote or backslash
const build = name => {
  const parts = S[name](), dist = (x, y, z) => { let d = 9; for (const p of parts) d = min(d, p[0](x, y, z)); return d; };
  const fill = s => { const o = [], m = Math.ceil(LIM / s);
    for (let l = -m; l < m; l++) for (let j = -m; j < m; j++) for (let i = -m; i < m; i++) {
      const x = (i + .5) * s, y = (j + .5) * s, z = (l + .5) * s; let d = 9, c = 0;
      for (const p of parts) { const e = p[0](x, y, z); if (e < d) { d = e; c = p[1]; } }
      if (d <= 0 && d > -s * 1.08) o.push([i + m, j + m, l + m, typeof c === "function" ? c(x, y, z) : c, x, y, z]);
    } return [o, m]; };
  let s = .095, [o, m] = fill(s);
  for (let t = 0; t < 8 && (o.length > COUNT || o.length < COUNT * .93); t++) { s *= sqrt(o.length / (COUNT * .965)); [o, m] = fill(s); }
  if (o.length > COUNT) throw new Error(name + ": too many beads");

  const [yaw, roll] = VIEW[name], [lx, ly, lz] = LIGHT;
  const x1 = lx * cos(yaw) - lz * sin(yaw), z1 = lx * sin(yaw) + lz * cos(yaw), L = [x1 * cos(roll) + ly * sin(roll), -x1 * sin(roll) + ly * cos(roll), z1];
  const blocked = (p, d, far) => { for (let t = s * 1.3; t < far; t += s * .7) if (dist(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t) < -s * .3) return 1; return 0; };
  const pal = [], cols = { x: "", y: "", z: "", c: "", a: "", l: "" };
  for (const [i, j, k, c, x, y, z] of o) {
    const e = s * .5, g = [dist(x + e, y, z) - dist(x - e, y, z), dist(x, y + e, z) - dist(x, y - e, z), dist(x, y, z + e) - dist(x, y, z - e)], gl = hypot(...g) || 1, n = g.map(v => v / gl);
    let open = 0, all = 0;
    for (const d of dirs) { const w = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (w > .1) { all += w; open += w * (1 - blocked([x, y, z], d, .9)); } }
    let lit = 0; for (let q = 0; q < 8; q++) { const r = dirs[q * 5]; lit += 1 - blocked([x, y, z], L.map((v, h) => v + r[h] * .09), 2.6); }
    let pi = pal.indexOf(c); if (pi < 0) pi = pal.push(c) - 1;
    cols.x += chr(i); cols.y += chr(j); cols.z += chr(k); cols.c += chr(pi); cols.a += chr(Math.round((all ? open / all : 1) * 9)); cols.l += chr(lit);
  }
  return { s: +s.toFixed(5), m, n: o.length, pal, ...cols };
};

const out = new URL("../public/beads/", import.meta.url), rest = {};
mkdirSync(out, { recursive: true });
for (const name of Object.keys(S)) { const b = build(name); console.log(name, b.n, "beads"); if (name === "robot") writeFileSync(new URL("robot.json", out), JSON.stringify({ robot: b })); else rest[name] = b; }
writeFileSync(new URL("rest.json", out), JSON.stringify(rest));
