import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { profile } from "../content/profile";
import { buildMailto, hasFormService, sendMessage, validate, type ContactInput, type FieldErrors } from "../lib/contact";
import { Reveal } from "../components/ui/Reveal";
import { Icon } from "../components/ui/Icon";
import { HireCard } from "../components/ui/HireCard";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="defer-render relative overflow-hidden border-t hairline py-24 [--defer-h:1570px] md:py-36 md:[--defer-h:1460px] lg:[--defer-h:1060px]">
      <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10 opacity-60" />
      <div aria-hidden="true" className="absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-volt-500/[0.06] blur-[120px]" />
      <div aria-hidden="true" className="glow-iris animate-drift-slow absolute -bottom-20 -left-56 -z-10 size-[680px] rounded-full" />

      <div className="container-x">
        <Reveal tilt>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="text-volt-300">06</span>
            <span aria-hidden="true" className="h-px w-8 bg-steel-500/60" />
            <span>Contact</span>
          </p>
          <h2 id="contact-title" className="max-w-5xl text-[clamp(2.4rem,7vw,5.6rem)] font-semibold uppercase leading-[0.95] tracking-[-0.04em]">
            <span className="text-chrome">Let&rsquo;s build</span>
            <br />
            something intelligent.
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal delay={0.06} className="lg:col-span-5">
            <p className="max-w-md text-[1.05rem] leading-relaxed text-steel-300">
              Hiring for an AI/ML, full-stack or software developer role, or have a project in mind? Send a message — I read everything and reply from my own inbox.
            </p>
            <HireCard className="mt-10 max-w-[420px]" />
            <ul className="mt-10 border-t hairline">
              <li className="border-b hairline">
                <EmailRow />
              </li>
              <li className="border-b hairline">
                <ContactLink icon="linkedin" label="LinkedIn" value="vraj-gandhi-aiml-and-full-stack-developer" href={profile.links.linkedin} />
              </li>
              <li className="border-b hairline">
                <ContactLink icon="github" label="GitHub" value={`github.com/${profile.links.githubUser}`} href={profile.links.github} />
              </li>
              <li className="border-b hairline">
                <a
                  href={profile.resume.href}
                  download={profile.resume.fileName}
                  className="group flex items-center justify-between gap-4 py-5 text-steel-100 hover:text-white"
                >
                  <span className="flex items-center gap-4">
                    <Icon name="file" className="size-5 text-steel-400" />
                    <span>
                      <span className="block eyebrow text-[0.6rem]">Resume</span>
                      <span className="block text-sm">{profile.resume.fileName}</span>
                    </span>
                  </span>
                  <Icon name="download" className="size-4 text-steel-400 group-hover:text-white" />
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ContactLink({ icon, label, value, href }: { icon: "linkedin" | "github"; label: string; value: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-5 text-steel-100 hover:text-white">
      <span className="flex min-w-0 items-center gap-4">
        <Icon name={icon} className="size-5 shrink-0 text-steel-400" />
        <span className="min-w-0">
          <span className="block eyebrow text-[0.6rem]">{label}</span>
          <span className="block truncate text-sm">{value}</span>
        </span>
      </span>
      <Icon name="arrowUpRight" className="size-4 shrink-0 text-steel-400 group-hover:text-white" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function EmailRow() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the mailto link still works */
    }
  };
  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-4 text-steel-100 hover:text-white">
        <Icon name="mail" className="size-5 shrink-0 text-steel-400" />
        <span className="min-w-0">
          <span className="block eyebrow text-[0.6rem]">Email</span>
          <span className="block truncate text-sm">{profile.email}</span>
        </span>
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/12 px-3 text-xs text-steel-200 transition-colors hover:border-white/30 hover:text-white"
      >
        <Icon name={copied ? "check" : "copy"} className="size-3.5" />
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; email: string } | { state: "error"; message: string } | { state: "mailto" };

function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<ContactInput>({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  // the form is replaced by the confirmation, so move keyboard/screen-reader focus to it
  const focusOnMount = useCallback((el: HTMLDivElement | null) => el?.focus(), []);

  const update =(field: keyof ContactInput) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field as keyof FieldErrors]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (values.company) return; // honeypot filled: silently ignore bots

    if (!hasFormService) {
      window.location.href = buildMailto(profile.email, values);
      setStatus({ state: "mailto" });
      return;
    }

    setStatus({ state: "sending" });
    try {
      await sendMessage(values);
      setStatus({ state: "sent", email: values.email.trim() });
      setValues({ name: "", email: "", message: "", company: "" });
    } catch (err) {
      setStatus({ state: "error", message: (err as Error).message || "Something went wrong." });
    }
  }

  if (status.state === "sent") {
    return (
      <div ref={focusOnMount} tabIndex={-1} role="status" className="surface-metal rounded-2xl p-8 focus:outline-none">
        <span className="inline-flex size-10 items-center justify-center rounded-full border border-signal-400/40 text-signal-400">
          <Icon name="check" className="size-5" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-medium text-steel-50">Message delivered.</h3>
        <p className="mt-2 text-steel-300">Thanks for reaching out — I&rsquo;ll reply to {status.email}.</p>
        <button type="button" onClick={() => setStatus({ state: "idle" })} className="mt-6 text-sm text-steel-300 underline-offset-4 hover:text-white hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  const field =
    "mt-2 block w-full rounded-xl border bg-ink-850/80 px-4 py-3 text-[0.95rem] text-steel-50 placeholder:text-steel-500 transition-colors focus:border-volt-400 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-volt-500/30";
  const border = (f: keyof FieldErrors) => (errors[f] ? "border-red-400/70" : "border-white/10 hover:border-white/20");

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="surface-metal rounded-2xl p-6 sm:p-8" aria-describedby={`${id}-hint`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm text-steel-200">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${id}-name-err` : undefined}
            className={`${field} ${border("name")}`}
            placeholder="Your name"
          />
          {errors.name && (
            <p id={`${id}-name-err`} className="mt-1.5 text-xs text-red-300">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm text-steel-200">
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={update("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${id}-email-err` : undefined}
            className={`${field} ${border("email")}`}
            placeholder="you@company.com"
          />
          {errors.email && (
            <p id={`${id}-email-err`} className="mt-1.5 text-xs text-red-300">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={`${id}-message`} className="text-sm text-steel-200">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          value={values.message}
          onChange={update("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${id}-message-err` : undefined}
          className={`${field} ${border("message")} resize-y`}
          placeholder="Tell me about the role or project…"
        />
        {errors.message && (
          <p id={`${id}-message-err`} className="mt-1.5 text-xs text-red-300">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and screen readers, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={update("company")} />
      </div>

      {status.state === "error" && (
        <div role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/[0.06] px-4 py-3 text-sm text-red-200">
          The message could not be sent: {status.message}{" "}
          <a className="underline underline-offset-4" href={buildMailto(profile.email, values)}>
            Email me directly instead.
          </a>
        </div>
      )}
      {status.state === "mailto" && (
        <div role="status" className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-steel-200">
          Your email app should now be open with this message filled in — press send there. If nothing opened, write to{" "}
          <a className="underline underline-offset-4" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          .
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${id}-hint`} className="text-xs text-steel-500">
          {hasFormService ? "Sent securely via Web3Forms. Your email is only used to reply." : "Opens your email app with the message filled in."}
        </p>
        <button
          type="submit"
          disabled={status.state === "sending"}
          className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-steel-50 px-6 text-sm font-medium text-ink-900 transition-colors hover:bg-white disabled:opacity-60"
        >
          {status.state === "sending" ? "Sending…" : hasFormService ? "Send message" : "Write email"}
          <Icon name={hasFormService ? "arrowRight" : "mail"} className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </form>
  );
}
