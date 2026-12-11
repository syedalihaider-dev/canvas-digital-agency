"use client";

import { useRef } from "react";
import MarkAperture from "@/components/Common/MarkAperture/MarkAperture";
import { gsap, useGSAP, SplitText, EASE, MEDIA, onIntroComplete } from "@/lib/animations";
import { ANCHORS, apertureDolly, cameraForElement, cameraInside } from "@/lib/mark";
import { COMPANY } from "@/lib/constants";
import { PROJECT_CTA } from "@/data/navigation";
import { useInViewVideo } from "@/hooks/useInViewVideo";
import styles from "./Hero.module.css";

/**
 * Scene 01 — The frame.
 * The mark is a window cut into the dark; a painting is being made behind it.
 * Scrolling dollies the camera into the negative space between the C and the D
 * until the painting is the whole screen, and the brand promise is written over it.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useInViewVideo(videoRef);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current!;
      const svg = svgRef.current!;
      const q = gsap.utils.selector(el);
      const lines = q("[data-line]") as HTMLElement[];
      const slot = q("[data-slot]")[0] as HTMLElement;
      const fill = q(`.${styles.bandFill}`)[0] as HTMLElement;
      const handedOff = document.documentElement.dataset.intro === "playing";

      const dolly = apertureDolly(
        svg,
        () => cameraForElement(slot, svg),
        (w, h) => cameraInside(ANCHORS.gap, w, h, 1.6),
      );
      const onResize = () => dolly.measure();
      window.addEventListener("resize", onResize);

      const mm = gsap.matchMedia();
      mm.add(MEDIA, (ctx) => {
        const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) {
          gsap.set(q("[data-reveal]"), { visibility: "visible" });
          return;
        }

        const splits = lines.map((line) => SplitText.create(line.querySelector("[data-chars]"), { type: "chars", mask: "chars" }));
        const after = SplitText.create(q("[data-after-line]"), { type: "lines", mask: "lines" });

        gsap.set(q("[data-reveal]"), { visibility: "visible" });
        gsap.set(splits.map((s) => s.chars), { yPercent: 105 });
        gsap.set(lines, { "--w": 70 });
        gsap.set(q("[data-fade]"), { opacity: 0, y: 24 });
        gsap.set(after.lines, { yPercent: 110 });
        gsap.set(q('[data-mark="c"]'), { x: -60, y: -40, opacity: 0 });
        gsap.set(q('[data-mark="d"]'), { x: 60, y: 40, opacity: 0 });
        gsap.set(q("[data-media]"), { scale: 1.25 });
        if (!handedOff) gsap.set(fill, { scaleX: 0 });

        // Entrance — the brackets slide home and lock, like the preloader's mark.
        const intro = gsap.timeline({ paused: true, defaults: { ease: EASE.reveal } });
        if (!handedOff) intro.to(fill, { scaleX: 1, duration: 0.9, ease: EASE.wipe }, 0);
        intro
          .to(q("[data-mark]"), { x: 0, y: 0, opacity: 1, duration: 1.6, ease: EASE.settle, stagger: 0.08 }, 0)
          .to(q("[data-media]"), { scale: 1.12, duration: 2.4, ease: EASE.settle }, 0)
          .to(splits[0].chars, { yPercent: 0, duration: 1.3, stagger: 0.035 }, 0.15)
          .to(splits[1].chars, { yPercent: 0, duration: 1.3, stagger: 0.035 }, 0.27)
          .to(splits[2].chars, { yPercent: 0, duration: 1.2, stagger: 0.03 }, handedOff ? 0.05 : 0.5)
          .to(lines, { "--w": 100, duration: 1.8, stagger: 0.1, ease: EASE.settle }, 0)
          .to(q("[data-fade]"), { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.7);
        const unsubscribe = onIntroComplete(contextSafe!(() => intro.play()));

        // Scroll — dolly through the gap between the brackets.
        const tl = gsap.timeline({
          defaults: { ease: EASE.drift },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: desktop ? "+=170%" : "+=130%",
            scrub: desktop ? 0.6 : true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: () => dolly.measure(),
          },
        });
        tl.to(lines[0], { xPercent: -22, opacity: 0, duration: 0.28 }, 0)
          .to(lines[1], { xPercent: 18, opacity: 0, duration: 0.28 }, 0.02)
          .to(lines[2], { xPercent: -12, opacity: 0, duration: 0.28 }, 0.04)
          .to(q("[data-fade]"), { opacity: 0, y: -30, duration: 0.2, stagger: 0.02 }, 0)
          .to(dolly.state, { t: 1, duration: 0.62, ease: "power1.in", onUpdate: dolly.render }, 0.06)
          .to(q("[data-media]"), { scale: 1, duration: 0.62 }, 0.06)
          .to(svg, { autoAlpha: 0, duration: 0.06 }, 0.64)
          .to(q("[data-veil]"), { opacity: 1, duration: 0.2 }, 0.66)
          .to(after.lines, { yPercent: 0, duration: 0.22, stagger: 0.05, ease: EASE.settle }, 0.7)
          .to({}, { duration: 0.08 });

        // Pointer — the frame drifts against the painting for a sense of depth.
        let onMove: ((e: PointerEvent) => void) | null = null;
        if (desktop) {
          const ox = gsap.quickTo(dolly.state, "ox", { duration: 1.4, ease: "power3", onUpdate: dolly.render });
          const oy = gsap.quickTo(dolly.state, "oy", { duration: 1.4, ease: "power3", onUpdate: dolly.render });
          const mx = gsap.quickTo(q("[data-media]"), "xPercent", { duration: 1.6, ease: "power3" });
          const my = gsap.quickTo(q("[data-media]"), "yPercent", { duration: 1.6, ease: "power3" });
          const widths = lines.map((line) => gsap.quickTo(line, "--w", { duration: 1.2, ease: "power3" }));
          onMove = (e: PointerEvent) => {
            if (intro.isActive() || dolly.state.t > 0.02) return;
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            ox(-nx * 14);
            oy(-ny * 10);
            mx(nx * 2.5);
            my(ny * 2.5);
            widths[0](100 + nx * 16);
            widths[1](100 - nx * 16);
          };
          window.addEventListener("pointermove", onMove, { passive: true });
        }

        return () => {
          unsubscribe();
          if (onMove) window.removeEventListener("pointermove", onMove);
          splits.forEach((s) => s.revert());
          after.revert();
        };
      });

      return () => {
        window.removeEventListener("resize", onResize);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className={styles.hero} data-surface="ink" aria-labelledby="hero-title">
      <div className={styles.media} data-media="">
        <video
          ref={videoRef}
          className={styles.video}
          src="/videos/hero-palette.mp4"
          poster="/videos/hero-palette-poster.jpg"
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      </div>
      <div className={styles.veil} data-veil="" aria-hidden="true" />

      <MarkAperture ref={svgRef} className={styles.aperture} />

      <div className={styles.inner}>
        <div className={styles.topline} data-reveal="" data-fade="">
          <p className="t-label">Creative &amp; digital agency</p>
          <p className="t-label">Scene 01 — The frame</p>
        </div>

        <div className={styles.slot} data-slot="" aria-hidden="true" />

        <h1 id="hero-title" className={styles.title}>
          <span className="sr-only">Canvas Digital — go above and beyond, digitally.</span>
          <span className={styles.line} data-line="1" aria-hidden="true" data-reveal="">
            <span data-chars="">Go above</span>
          </span>
          <span className={styles.line} data-line="2" aria-hidden="true" data-reveal="">
            <span data-chars="">
              <em className="t-serif">&amp;</em> beyond
            </span>
          </span>
          <span className={styles.line} data-line="3" aria-hidden="true">
            <span className={styles.band} data-hero-band="">
              <span className={styles.bandFill} />
              <span className={styles.bandText} data-chars="" data-reveal="">
                Digitally
              </span>
            </span>
          </span>
        </h1>

        <div className={styles.aside} data-reveal="" data-fade="">
          <p className={styles.intro}>
            A one-stop creative and digital agency. Branding, marketing and technology that help businesses grow,
            reach further and drive sales.
          </p>
          <div className={styles.actions}>
            <a href={PROJECT_CTA.href} className={styles.primary} data-cursor="hide">
              <span>{PROJECT_CTA.label}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 13L13 3M13 3H5M13 3v8" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </a>
            <a href="#work" className={styles.secondary}>
              See the work
            </a>
          </div>
        </div>

        <div className={styles.bottom} data-reveal="" data-fade="">
          <p className="t-label">Part of the {COMPANY.group}</p>
          <a href="#about" className={`t-label ${styles.scrollCue}`}>
            Scroll to enter the frame
            <span className={styles.scrollLine} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className={styles.after} data-reveal="">
        <p className={styles.afterText} data-after-line="">
          Creating a brand identity that <em className="t-serif">sells</em> your business.
        </p>
      </div>
    </section>
  );
}
