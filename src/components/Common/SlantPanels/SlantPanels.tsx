import { cx } from "@/lib/utils";
import styles from "./SlantPanels.module.css";

/**
 * Split-screen transition cut at the exact angle of the C's slanted terminal.
 * Two panels (with a yellow leading edge on the C side) meet or part along the
 * seam. Sections position them with slantPanelsOpen() and animate xPercent to
 * 0 (closed) or back to ±101 (open).
 */
export default function SlantPanels({ className }: { className?: string }) {
  return (
    <div className={cx(styles.panels, className)} aria-hidden="true">
      <div className={cx(styles.panel, styles.edge)} data-panel="edge" />
      <div className={cx(styles.panel, styles.c)} data-panel="c" />
      <div className={cx(styles.panel, styles.d)} data-panel="d" />
    </div>
  );
}

/** Park the panels off screen (open) and make them visible. Call inside a gsap context. */
export function slantPanelsOpen(gsap: typeof import("gsap").gsap, scope: (sel: string) => Element[]) {
  gsap.set(scope('[data-panel="edge"], [data-panel="c"]'), { xPercent: -101, visibility: "visible" });
  gsap.set(scope('[data-panel="d"]'), { xPercent: 101, visibility: "visible" });
}

/** Panels covering the screen (closed). */
export function slantPanelsClosed(gsap: typeof import("gsap").gsap, scope: (sel: string) => Element[]) {
  gsap.set(scope("[data-panel]"), { xPercent: 0, visibility: "visible" });
}
