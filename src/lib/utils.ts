/** Join class names, skipping falsy values. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Format an ISO date (YYYY-MM-DD) deterministically, independent of server/client locale. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** "/#contact" → "#contact" when on the homepage; used for in-page smooth scrolling. */
export function hashFromHref(href: string): string | null {
  const i = href.indexOf("#");
  return i >= 0 && (href.startsWith("/#") || href.startsWith("#")) ? href.slice(i) : null;
}
