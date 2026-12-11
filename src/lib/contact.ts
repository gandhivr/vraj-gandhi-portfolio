// Contact form delivery.
// • With VITE_WEB3FORMS_ACCESS_KEY set, messages are sent through Web3Forms
//   (a hosted form backend) and success is shown ONLY when their API confirms it.
// • Without a key, the form opens the visitor's email app with the message
//   pre-filled. It never pretends a message was sent.

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  /** Honeypot field — real people leave it empty. */
  company: string;
}

export type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(input: ContactInput): FieldErrors {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  if (name.length < 2) errors.name = "Please enter your name.";
  else if (name.length > 80) errors.name = "Please keep your name under 80 characters.";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address so I can reply.";
  if (message.length < 20) errors.message = "Please write at least 20 characters.";
  else if (message.length > 3000) errors.message = "Please keep your message under 3,000 characters.";
  return errors;
}

export const formServiceKey: string = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? "").trim();
export const hasFormService = formServiceKey.length > 0;

export function buildMailto(to: string, input: ContactInput): string {
  const subject = `Portfolio enquiry from ${input.name.trim()}`;
  const body = `${input.message.trim()}\n\n— ${input.name.trim()}\n${input.email.trim()}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function sendMessage(input: ContactInput, signal?: AbortSignal): Promise<void> {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    signal,
    body: JSON.stringify({
      access_key: formServiceKey,
      subject: `Portfolio enquiry from ${input.name.trim()}`,
      from_name: "vraj-gandhi portfolio",
      name: input.name.trim(),
      email: input.email.trim(),
      message: input.message.trim(),
      botcheck: input.company,
    }),
  });

  let data: { success?: boolean; message?: string } = {};
  try {
    data = await res.json();
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok || data.success !== true) {
    throw new Error(data.message || `The message service returned an error (${res.status}).`);
  }
}
