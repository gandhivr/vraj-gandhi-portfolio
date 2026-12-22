import { profile } from "../../content/profile";
import { Icon } from "../ui/Icon";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/[0.06] py-10">
      <div className="container-x flex flex-col gap-6 text-sm text-steel-400 md:flex-row md:items-center md:justify-between">
        <p>
          {/* the page is pre-rendered at build time; a visit in a later year must not count as a mismatch */}
          © <span suppressHydrationWarning>{year}</span> {profile.name} · {profile.location}
        </p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li>
            <a className="link-underline hover:text-steel-100" href={profile.links.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="link-underline hover:text-steel-100" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className="link-underline hover:text-steel-100" href={`mailto:${profile.email}`}>
              Email
            </a>
          </li>
          <li>
            {/* #main exists on every page (#top is only on the home page) */}
            <a className="inline-flex items-center gap-1.5 hover:text-steel-100" href="#main">
              Back to top <Icon name="arrowRight" className="size-3.5 -rotate-90" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
