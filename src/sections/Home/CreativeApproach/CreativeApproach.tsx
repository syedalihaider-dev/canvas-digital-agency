"use client";

import { useRef } from "react";
import Image from "next/image";
import { APPROACH } from "@/data/approach";
import { gsap, useGSAP, EASE, MEDIA } from "@/lib/animations";
import { ANCHORS, MARK, MARK_CENTER, lerpCamera, silhouetteClip, type Camera } from "@/lib/mark";
import { cx } from "@/lib/utils";
import styles from "./CreativeApproach.module.css";

const IMAGES: Record<(typeof APPROACH)[number]["key"], { src: string; alt: string }> = {
  prime: { src: "/images/scenes/prime.jpg", alt: "Close-up of a camera lens aperture opening" },
  sketch: { src: "/images/scenes/sketch.jpg", alt: "An artist sketching on canvas with a fine brush" },
  colour: { src: "/images/scenes/colour.jpg", alt: "A designer colouring an illustration on a drawing tablet" },
  frame: { src: "/images/scenes/frame.jpg", alt: "Designers working at a desk with large monitors" },
  exhibit: { src: "/images/scenes/exhibit.jpg", alt: "A typographic design being refined on screen" },
};

/**
 * Scene 06 — How we work.
 * One pinned stage, five full-bleed scenes. Each change of scene uses a
 * different piece of the brand's grammar: the C's slant, the mark's
 * silhouette, the DIGITAL band and the closing brackets — so the process is
 * told in the same visual language as the logo.
 */
export default function CreativeApproach() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const layers = q("[data-layer]") as HTMLElement[];
      const copies = q("[data-copy]") as HTMLElement[];
      const steps = q("[data-step]") as HTMLElement[];
      const mm = gsap.matchMedia();

      mm.add(MEDIA.desktop, () => {
        const vw = () => el.clientWidth;
        const vh = () => window.innerHeight;
        gsap.set(layers.slice(1), { autoAlpha: 0 });
        gsap.set(copies.slice(1), { autoAlpha: 0, yPercent: 12 });

        const tl = gsap.timeline({
          defaults: { ease: EASE.drift },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=420%",
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(APPROACH.length - 1, Math.floor(self.progress * APPROACH.length * 0.999));
              steps.forEach((s, i) => s.toggleAttribute("data-active", i === idx));
            },
          },
        });

        tl.addLabel("s0").fromTo(q('[data-layer="prime"] img'), { scale: 1.25 }, { scale: 1.05, duration: 1 }, 0);

        const swapCopy = (i: number, at: number) => {
          tl.to(copies[i - 1], { autoAlpha: 0, yPercent: -12, duration: 0.3 }, at).to(
            copies[i],
            { autoAlpha: 1, yPercent: 0, duration: 0.4, ease: EASE.settle },
            at + 0.35,
          );
        };

        // 0 → 1 · Sketch arrives along the C's slant.
        tl.set(layers[1], { autoAlpha: 1, clipPath: "polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)" }, 1)
          .to(layers[1], { clipPath: "polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)", duration: 1, ease: EASE.wipe }, 1)
          .fromTo(layers[1].querySelector("img"), { scale: 1.3, xPercent: -6 }, { scale: 1.05, xPercent: 0, duration: 1.3 }, 1);
        swapCopy(1, 1.1);
        tl.addLabel("s1", 2.1);

        // 1 → 2 · Colour opens through the mark's silhouette.
        const from = (): Camera => ({ px: MARK_CENTER[0], py: MARK_CENTER[1], k: (vh() * 0.16) / MARK.h });
        const to = (): Camera => ({ px: ANCHORS.core[0], py: ANCHORS.core[1], k: Math.max(vw(), vh()) / 90 });
        const portal = { t: 0 };
        tl.set(layers[2], { autoAlpha: 1 }, 2.4)
          .fromTo(
            portal,
            { t: 0 },
            {
              t: 1,
              duration: 1.1,
              ease: "power2.in",
              onUpdate: () => {
                layers[2].style.clipPath =
                  portal.t >= 1 ? "none" : silhouetteClip(lerpCamera(from(), to(), portal.t), vw(), vh());
              },
            },
            2.4,
          )
          .fromTo(layers[2].querySelector("img"), { scale: 1.4 }, { scale: 1.05, duration: 1.3 }, 2.4);
        swapCopy(2, 2.5);
        tl.addLabel("s2", 3.6);

        // 2 → 3 · Frame is uncovered behind the yellow DIGITAL band.
        tl.set(layers[3], { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, 3.9)
          .fromTo(q("[data-band]"), { xPercent: -100, visibility: "visible" }, { xPercent: 100 * (1 + 1 / 0.18), duration: 1.1, ease: EASE.wipe }, 3.9)
          .to(layers[3], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: EASE.wipe }, 3.9)
          .fromTo(layers[3].querySelector("img"), { scale: 1.2 }, { scale: 1.05, duration: 1.3 }, 3.9);
        swapCopy(3, 4.0);
        tl.addLabel("s3", 5.1);

        // 3 → 4 · Exhibit: the brackets close in and open on the finished piece.
        tl.fromTo(q('[data-corner="c"]'), { x: "-60vw", y: "-60vh", visibility: "visible" }, { x: 0, y: 0, duration: 0.6, ease: EASE.wipe }, 5.4)
          .fromTo(q('[data-corner="d"]'), { x: "60vw", y: "60vh", visibility: "visible" }, { x: 0, y: 0, duration: 0.6, ease: EASE.wipe }, 5.4)
          .set(layers[4], { autoAlpha: 1, clipPath: "inset(50% 50% 50% 50%)" }, 6)
          .to(layers[4], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: EASE.wipe }, 6)
          .to(q('[data-corner="c"]'), { x: "-60vw", y: "-60vh", duration: 0.6, ease: EASE.wipe }, 6.05)
          .to(q('[data-corner="d"]'), { x: "60vw", y: "60vh", duration: 0.6, ease: EASE.wipe }, 6.05)
          .fromTo(layers[4].querySelector("img"), { scale: 1.25 }, { scale: 1.05, duration: 1.1 }, 6);
        swapCopy(4, 5.9);
        tl.addLabel("s4", 7).to({}, { duration: 0.4 });
      });

      mm.add(MEDIA.mobile, () => {
        layers.forEach((layer) => {
          gsap
            .timeline({ defaults: { ease: EASE.drift }, scrollTrigger: { trigger: layer, start: "top 85%", end: "top 30%", scrub: true } })
            .fromTo(layer, { clipPath: "inset(12% 12% 12% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
            .fromTo(layer.querySelector("img"), { scale: 1.3 }, { scale: 1 }, 0);
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="approach" ref={root} className={styles.section} data-surface="ink" aria-labelledby="approach-title">
      <div className={styles.stage}>
        <header className={styles.head}>
          <p className="t-label">Scene 06 — How we work</p>
          <h2 id="approach-title" className={styles.title}>
            From blank canvas to <em className="t-serif">masterpiece</em>
          </h2>
        </header>

        <ol className={styles.scenes}>
          {APPROACH.map((stage, i) => (
            <li key={stage.key} className={cx(styles.scene, styles[stage.key])}>
              <div className={styles.layer} data-layer={stage.key}>
                <Image
                  src={IMAGES[stage.key].src}
                  alt={IMAGES[stage.key].alt}
                  fill
                  sizes="100vw"
                  quality={75}
                  className={styles.img}
                />
                <span className={styles.shade} aria-hidden="true" />
              </div>
              <div className={styles.copy} data-copy="">
                <p className={styles.verb} aria-hidden="true">
                  {stage.verb}
                </p>
                <div className={styles.text}>
                  <p className="t-label">
                    {String(i + 1).padStart(2, "0")} — {stage.disciplines}
                  </p>
                  <h3 className={styles.stageTitle}>{stage.title}</h3>
                  <p className={styles.body}>{stage.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <span className={styles.band} data-band="" aria-hidden="true" />
        <span className={cx(styles.corner, styles.cornerC)} data-corner="c" aria-hidden="true" />
        <span className={cx(styles.corner, styles.cornerD)} data-corner="d" aria-hidden="true" />

        <ul className={styles.steps} aria-hidden="true">
          {APPROACH.map((stage, i) => (
            <li key={stage.key} data-step="" data-active={i === 0 || undefined}>
              <span>{String(i + 1).padStart(2, "0")}</span> {stage.verb}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
