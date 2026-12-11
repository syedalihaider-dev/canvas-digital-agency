import type Lenis from "lenis";

/**
 * Single Lenis instance shared by SmoothScroll (owner), Header and in-page
 * links. Falls back to native scrolling when Lenis is disabled.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null): void {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

export function scrollToTarget(target: string | HTMLElement | number, opts: { immediate?: boolean } = {}): void {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (el === null) return;
  if (instance) {
    instance.scrollTo(el, { offset: 0, duration: 1.6, immediate: opts.immediate });
    return;
  }
  if (typeof el === "number") window.scrollTo({ top: el, behavior: opts.immediate ? "auto" : "smooth" });
  else el.scrollIntoView({ behavior: opts.immediate ? "auto" : "smooth", block: "start" });
}

export function lockScroll(locked: boolean): void {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
