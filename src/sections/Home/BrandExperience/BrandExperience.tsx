"use client";

import { useRef } from "react";
import MarkAperture from "@/components/Common/MarkAperture/MarkAperture";
import { gsap, useGSAP, EASE, MEDIA } from "@/lib/animations";
import { apertureDolly, cameraForElement } from "@/lib/mark";
import { WORK_HEADLINE } from "@/data/portfolio";
import styles from "./BrandExperience.module.css";

/**
 * Where each of the mark's seven pieces waits before it is assembled, in mark
 * units relative to its home position, with a rotation. Order matches
 * MARK_PIECES: C (top bar, upright, foot), D (lintel, upright, base, stub).
 */
const SCATTER: [number, number, number][] = [
  [-250, -175, -24],
  [-380, -60, 16],
  [-210, 215, -12],
  [250, -205, 20],
  [380, 70, -14],
  [170, 230, 10],
  [30, -255, 28],
];

/**
 * Scene 08 — The yellow room.
 * The studio's line from the live site shears across a field of brand yellow,
 * surrounded by the seven pieces of the mark thrown apart. As you scroll the
 * words step aside and the pieces fly home, locking into the logo — the brand
 * literally assembling itself out of its own parts.
 */
export default function BrandExperience() {
  const root = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const svg = svgRef.current!;
      const q = gsap.utils.selector(el);
      const slot = q("[data-slot]")[0] as HTMLElement;
      const camera = () => cameraForElement(slot, svg);
      const dolly = apertureDolly(svg, camera, camera);
      const onResize = () => dolly.measure();
      window.addEventListener("resize", onResize);

      const rows = q("[data-row]") as HTMLElement[];
      const pieces = q("[data-piece]") as Element[];
      const mm = gsap.matchMedia();

      mm.add(MEDIA, (ctx) => {
        const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        const scale = desktop ? 1 : 0.55;
        pieces.forEach((p, i) =>
          gsap.set(p, {
            x: SCATTER[i][0] * scale,
            y: SCATTER[i][1] * scale,
            rotate: SCATTER[i][2],
            transformOrigin: "50% 50%",
          }),
        );

        const tl = gsap.timeline({
          defaults: { ease: EASE.drift },
          scrollTrigger: {
            trigger: el,
            start: desktop ? "top top" : "top 70%",
            end: desktop ? "+=220%" : "bottom 60%",
            pin: desktop,
            scrub: desktop ? 0.6 : true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: () => dolly.measure(),
          },
        });

        // The line shears in from alternating sides…
        tl.fromTo(rows[0], { xPercent: 40, skewX: -12 }, { xPercent: 0, skewX: 0, duration: 0.35 }, 0)
          .fromTo(rows[1], { xPercent: -40, skewX: 12 }, { xPercent: 0, skewX: 0, duration: 0.35 }, 0.03)
          .fromTo(rows[2], { xPercent: 45, skewX: -12 }, { xPercent: 0, skewX: 0, duration: 0.35 }, 0.06)
          .to({}, { duration: 0.12 });

        if (desktop) {
          // …then steps aside as the pieces fly home and lock.
          tl.to(rows[0], { xPercent: -60, opacity: 0, duration: 0.3 }, 0.5)
            .to(rows[1], { xPercent: 60, opacity: 0, duration: 0.3 }, 0.52)
            .to(rows[2], { xPercent: -60, opacity: 0, duration: 0.3 }, 0.54);
        }
        tl.to(pieces, { x: 0, y: 0, rotate: 0, duration: 0.4, stagger: 0.03, ease: EASE.settle }, desktop ? 0.52 : 0.25)
          .fromTo(q("[data-sign]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.15 }, desktop ? 0.9 : 0.6)
          .to({}, { duration: 0.1 });
      });

      return () => {
        window.removeEventListener("resize", onResize);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.section} data-surface="yellow" aria-labelledby="interlude-title">
      <div className={styles.slot} data-slot="" aria-hidden="true" />
      <MarkAperture ref={svgRef} mode="pieces" className={styles.mark} />

      <h2 id="interlude-title" className={styles.rows}>
        <span className="sr-only">{WORK_HEADLINE}</span>
        <span className={styles.row} data-row="" aria-hidden="true">
          We design brands
        </span>
        <span className={styles.row} data-row="" aria-hidden="true">
          for brands <em className="t-serif">that</em>
        </span>
        <span className={styles.row} data-row="" aria-hidden="true">
          change the world
        </span>
      </h2>

      <p className={`t-label ${styles.sign}`} data-sign="">
        Scene 08 — Canvas Digital, assembled
      </p>
    </section>
  );
}
