import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** "panel" = centred card; "sheet" = full-screen (mobile menu). */
  variant?: "panel" | "sheet";
  hideTitle?: boolean;
}

/**
 * Accessible modal built on the native <dialog> element: focus is trapped,
 * Esc closes it and the page behind becomes inert — all handled by the browser.
 */
export function Dialog({ open, onClose, title, children, variant = "panel", hideTitle = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Several dialogs can be on one page (menu, certificates), so each needs its own title id.
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        document.documentElement.style.overflow = "";
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === ref.current) onClose();
      }}
      className={
        variant === "sheet"
          ? "m-0 h-[100dvh] max-h-none w-screen max-w-none bg-ink-900/95 p-0 text-steel-100 backdrop:bg-ink-950/70 backdrop:backdrop-blur-sm"
          : "m-auto w-[min(960px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-hidden rounded-2xl border border-white/10 bg-ink-850 p-0 text-steel-100 shadow-2xl backdrop:bg-ink-950/80 backdrop:backdrop-blur-sm"
      }
    >
      <div className={variant === "sheet" ? "flex h-full flex-col" : "flex max-h-[calc(100dvh-2rem)] flex-col"}>
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
          <h2 id={titleId} className={hideTitle ? "sr-only" : "font-display text-base font-medium text-steel-100"}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex size-10 items-center justify-center rounded-full border border-white/10 text-steel-200 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Close"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </dialog>
  );
}
