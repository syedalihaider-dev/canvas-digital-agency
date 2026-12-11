"use client";

import { useId, useState, type FormEvent } from "react";
import { COMPANY } from "@/lib/constants";
import { validateContact, type ContactErrors, type ContactField, type ContactPayload, type ContactResponse } from "@/lib/contact";
import { cx } from "@/lib/utils";
import styles from "./ContactForm.module.css";

type Status = "idle" | "submitting" | "success" | "error";

const FIELDS: { name: ContactField; label: string; type: string; autoComplete: string; required: boolean; wide?: boolean }[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "company", label: "Company", type: "text", autoComplete: "organization", required: true },
  { name: "message", label: "Tell us about your project", type: "textarea", autoComplete: "off", required: false, wide: true },
];

const EMPTY: ContactPayload = { name: "", phone: "", email: "", company: "", message: "", website: "" };

/**
 * Lead form. Mirrors the live site's fields (name, phone, email, company,
 * message), validates on both sides, and only reports success when the server
 * confirms the lead was accepted by the mail handler.
 */
export default function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");

  const update = (name: keyof ContactPayload, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (name !== "website" && touched[name]) setErrors(validateContact(next));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    setTouched({ name: true, phone: true, email: true, company: true, message: true });
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => null)) as ContactResponse | null;
      if (res.ok && data?.ok) {
        setStatus("success");
        setValues(EMPTY);
        return;
      }
      if (data && !data.ok && data.error === "invalid") {
        setErrors(data.fields);
        setStatus("idle");
        return;
      }
      setServerMessage(data && !data.ok && "message" in data ? data.message : "");
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className={styles.success} role="status">
        <p className={styles.successTitle}>
          Thank you — <em className="t-serif">message received.</em>
        </p>
        <p>We&rsquo;ll be in touch soon. In the meantime you can always reach us at {COMPANY.email}.</p>
        <button type="button" className={styles.again} onClick={() => setStatus("idle")}>
          Send another note
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-describedby={`${id}-status`}>
      {FIELDS.map((field) => {
        const fieldId = `${id}-${field.name}`;
        const error = touched[field.name] ? errors[field.name] : undefined;
        const common = {
          id: fieldId,
          name: field.name,
          value: values[field.name],
          autoComplete: field.autoComplete,
          required: field.required,
          placeholder: " ",
          "aria-invalid": Boolean(error) || undefined,
          "aria-describedby": error ? `${fieldId}-error` : undefined,
          onChange: (e: { target: { value: string } }) => update(field.name, e.target.value),
          onBlur: () => {
            setTouched((t) => ({ ...t, [field.name]: true }));
            setErrors(validateContact(values));
          },
          className: styles.input,
          "data-cursor": "hide",
        };
        return (
          <div key={field.name} className={cx(styles.field, field.wide && styles.wide, error && styles.hasError)}>
            <div className={styles.control}>
            {field.type === "textarea" ? (
              <textarea {...common} rows={4} maxLength={4000} />
            ) : (
              <input {...common} type={field.type} inputMode={field.type === "tel" ? "tel" : undefined} />
            )}
            <label htmlFor={fieldId} className={styles.label}>
              {field.label}
              {field.required ? <span aria-hidden="true"> *</span> : <span className={styles.optional}> (optional)</span>}
            </label>
            </div>
            {error ? (
              <p id={`${fieldId}-error`} className={styles.error}>
                {error}
              </p>
            ) : null}
          </div>
        );
      })}

      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={status === "submitting"} data-cursor="hide">
          <span>{status === "submitting" ? "Sending…" : "Get started"}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 13L13 3M13 3H5M13 3v8" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <p id={`${id}-status`} className={styles.status} role="status" aria-live="polite">
          {status === "error"
            ? serverMessage || `Something went wrong sending your message. Please try again, or email ${COMPANY.email}.`
            : ""}
        </p>
      </div>
    </form>
  );
}
