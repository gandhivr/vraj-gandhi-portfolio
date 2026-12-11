import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface Props {
  index: string;
  label: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  align?: "left" | "split";
}

/** Numbered section header: "02 — Selected work" + display title. */
export function SectionHeading({ index, label, title, description, id, align = "split" }: Props) {
  return (
    <Reveal tilt className={`mb-12 md:mb-16 ${align === "split" ? "grid gap-6 md:grid-cols-12 md:items-end" : ""}`}>
      <div className={align === "split" ? "md:col-span-7" : ""}>
        <p className="eyebrow mb-5 flex items-center gap-3">
          <span className="text-volt-300">{index}</span>
          <span aria-hidden="true" className="h-px w-8 bg-steel-500/60" />
          <span>{label}</span>
        </p>
        <h2 id={id} className="text-3xl font-semibold leading-[1.08] text-steel-50 sm:text-4xl md:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <div className={align === "split" ? "md:col-span-5 md:pb-1" : "mt-5 max-w-2xl"}>
          <p className="text-base leading-relaxed text-steel-300">{description}</p>
        </div>
      )}
    </Reveal>
  );
}
