/** Shared contact-form schema — used by the client form and the API route. */

export type ContactPayload = {
  name: string;
  phone: string;
  email: string;
  company: string;
  message: string;
  /** Honeypot — real visitors never fill this. */
  website?: string;
};

export type ContactField = keyof Omit<ContactPayload, "website">;
export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]{7,24}$/;

export function validateContact(input: Partial<ContactPayload>): ContactErrors {
  const errors: ContactErrors = {};
  const name = (input.name ?? "").trim();
  const phone = (input.phone ?? "").trim();
  const email = (input.email ?? "").trim();
  const company = (input.company ?? "").trim();
  const message = (input.message ?? "").trim();

  if (name.length < 2) errors.name = "Please tell us your name.";
  else if (name.length > 80) errors.name = "That name is a little long.";

  const digits = phone.replace(/\D/g, "");
  if (!PHONE_RE.test(phone) || digits.length < 7 || digits.length > 15) errors.phone = "Please enter a valid phone number.";

  if (!EMAIL_RE.test(email) || email.length > 160) errors.email = "Please enter a valid email address.";

  if (company.length < 1) errors.company = "Please add your company name.";
  else if (company.length > 120) errors.company = "That company name is a little long.";

  if (message.length > 4000) errors.message = "Please keep your message under 4,000 characters.";

  return errors;
}

export type ContactResponse =
  | { ok: true }
  | { ok: false; error: "invalid"; fields: ContactErrors }
  | { ok: false; error: "unavailable" | "failed"; message: string };
