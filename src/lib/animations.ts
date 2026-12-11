/**
 * Shared motion system. Import gsap / ScrollTrigger / SplitText / useGSAP from
 * here (never from "gsap" directly) so plugins are registered exactly once.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1 });
  // Mobile URL-bar resizes shouldn't re-run every trigger calculation.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Motion vocabulary — every section picks from these, never ad-hoc values. */
export const EASE = {
  reveal: "expo.out",
  wipe: "power4.inOut",
  drift: "none",
  settle: "power3.out",
  snap: "back.out(1.6)",
} as const;

/**
 * gsap.matchMedia conditions. "motion" = user hasn't asked for reduced motion.
 * Sections branch on desktop/mobile to give touch devices lighter choreography.
 */
export const MEDIA = {
  desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 899.98px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export type MediaConditions = { desktop?: boolean; mobile?: boolean; reduce?: boolean };

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MEDIA.reduce).matches;
}

/* -------------------------------------------------------------------------- */
/* Intro handshake: the preloader announces completion, the hero listens.     */
/* -------------------------------------------------------------------------- */

const INTRO_EVENT = "cd:intro-complete";

export function isIntroComplete(): boolean {
  if (typeof document === "undefined") return false;
  const state = document.documentElement.dataset.intro;
  return state === "done" || state === "skip";
}

export function announceIntroComplete(): void {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/**
 * Run `cb` once the intro has finished. If it already has, `cb` is deferred to
 * a microtask — never invoked synchronously — so callers can safely pass a
 * contextSafe() function while their own gsap context is still being created.
 */
export function onIntroComplete(cb: () => void): () => void {
  if (isIntroComplete()) {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) cb();
    });
    return () => {
      cancelled = true;
    };
  }
  const handler = () => cb();
  window.addEventListener(INTRO_EVENT, handler, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, handler);
}

/**
 * Split text into masked lines (+ optional words/chars) with automatic
 * re-splitting on resize. Returns the SplitText instance so callers can
 * revert it inside their gsap context cleanup.
 */
export function splitLines(
  target: gsap.DOMTarget,
  opts: { type?: string; onSplit?: (self: SplitText) => gsap.core.Animation | void } = {},
): SplitText {
  return SplitText.create(target, {
    type: opts.type ?? "lines",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: Boolean(opts.onSplit),
    onSplit: opts.onSplit,
  });
}
