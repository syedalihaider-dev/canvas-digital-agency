"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import styles from "./CustomCursor.module.css";

/**
 * Pointer companion. Elements opt in with:
 *   data-cursor="label"  data-cursor-label="View"   → grows into a labelled disc
 *   data-cursor="hide"                               → steps aside (buttons, fields)
 * Mounted only for fine pointers without reduced motion; touch devices never see it.
 */
export default function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      el.dataset.active = "";
      const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });

      const onMove = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        el.dataset.visible = "";
      };
      const onLeave = () => delete el.dataset.visible;
      const onOver = (e: PointerEvent) => {
        const target = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        const mode = target?.dataset.cursor ?? "";
        el.dataset.mode = mode;
        if (mode === "label" && label.current) label.current.textContent = target?.dataset.cursorLabel ?? "";
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        delete el.dataset.active;
      };
    });
    return () => mm.revert();
  });

  return (
    <div ref={root} className={styles.cursor} aria-hidden="true">
      <span className={styles.disc}>
        <span ref={label} className={styles.label} />
      </span>
    </div>
  );
}
