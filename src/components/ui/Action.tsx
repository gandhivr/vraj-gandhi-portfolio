import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "btn-shine h-11 px-5 bg-steel-50 text-ink-900 hover:bg-white shadow-[inset_0_-2px_0_rgb(0_0_0/0.12),0_0_0_1px_rgb(255_255_255/0.2)]",
  secondary: "h-11 px-5 surface-metal text-steel-100 hover:border-volt-400/50 hover:text-white",
  ghost: "h-9 px-1 text-steel-200 hover:text-white",
};

interface ActionProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  icon?: IconName;
  /** Icon placed before the label instead of after it. */
  leadingIcon?: IconName;
  download?: string | boolean;
  className?: string;
  ariaLabel?: string;
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);
const isFile = (href: string) => /\.[a-z0-9]{2,5}$/i.test(href.split("?")[0]);

/** A link styled as a button. Internal routes use the router; files and external links use <a>. */
export function Action({ href, children, variant = "secondary", icon, leadingIcon, download, className = "", ariaLabel }: ActionProps) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const content = (
    <>
      {leadingIcon && <Icon name={leadingIcon} className="size-4 shrink-0" />}
      <span>{children}</span>
      {icon && (
        <Icon
          name={icon}
          className={`size-4 shrink-0 transition-transform duration-300 ${
            icon === "arrowUpRight" ? "group-hover:-translate-y-0.5 group-hover:translate-x-0.5" : icon === "arrowRight" ? "group-hover:translate-x-0.5" : ""
          }`}
        />
      )}
    </>
  );

  if (isExternal(href)) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={cls}
        aria-label={ariaLabel}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} className={cls} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }

  if (isFile(href) || download) {
    return (
      <a href={href} className={cls} aria-label={ariaLabel} download={download === true ? "" : download}>
        {content}
      </a>
    );
  }

  return (
    <Link to={href} className={cls} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}
