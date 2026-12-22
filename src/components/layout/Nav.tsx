import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { profile } from "../../content/profile";
import { useActiveSection } from "../../hooks/useActiveSection";
import { HOME_PATH } from "../../lib/routeMeta";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/Icon";

export const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const { pathname } = useLocation();
  const onHome = pathname === HOME_PATH;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ids = useMemo(() => NAV_ITEMS.map((i) => i.id), []);
  const active = useActiveSection(ids, onHome);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const hrefFor = (id: string) => (onHome ? `#${id}` : `${HOME_PATH}#${id}`);

  return (
    <header
      className={`vt-nav fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled ? "border-b border-white/[0.06] bg-ink-900/75 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="container-x flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <Link to={HOME_PATH} className="group flex items-center gap-3" aria-label="Vraj Gandhi, home">
          <Monogram />
          <span className="hidden font-display text-[0.95rem] font-medium tracking-tight text-steel-100 sm:inline">
            Vraj Gandhi
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = onHome && active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={hrefFor(item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative rounded-full px-3.5 py-2 text-sm transition-colors ${
                    isActive ? "text-white" : "text-steel-300 hover:text-white"
                  }`}
                >
                  {isActive && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-white/[0.06]" />}
                  <span className="relative">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="/"
            className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-steel-50 px-4 text-sm font-medium text-ink-900 transition-colors hover:bg-white"
          >
            3D portfolio
          </a>
          <a
            href={profile.resume.href}
            download={profile.resume.fileName}
            className="hidden h-10 items-center gap-2 rounded-full border border-white/12 px-4 text-sm text-steel-100 transition-colors hover:border-volt-400/60 hover:text-white sm:inline-flex"
          >
            <Icon name="download" className="size-4" />
            Resume
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-white/12 text-steel-100 lg:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Icon name="menu" className="size-5" />
          </button>
        </div>
      </nav>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" variant="sheet" hideTitle>
        <div className="container-x flex min-h-full flex-col justify-between gap-10 py-8">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={hrefFor(item.id)}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-white/[0.06] py-4 font-display text-3xl font-medium text-steel-100 hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <a
              href={profile.resume.href}
              download={profile.resume.fileName}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-steel-50 px-5 text-sm font-medium text-ink-900"
            >
              <Icon name="download" /> Download resume
            </a>
            <a href={`mailto:${profile.email}`} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/12 px-5 text-sm">
              <Icon name="mail" /> Email
            </a>
          </div>
        </div>
      </Dialog>
    </header>
  );
}

/** "VG" monogram set in a small chrome-edged tile. */
export function Monogram() {
  return (
    <span className="relative inline-flex size-9 items-center justify-center overflow-hidden rounded-[10px] border border-white/15 bg-gradient-to-b from-ink-600 to-ink-850 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]">
      <span className="font-display text-[0.8rem] font-semibold tracking-tight text-chrome">VG</span>
      <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 size-1 rounded-full bg-volt-400" />
    </span>
  );
}
