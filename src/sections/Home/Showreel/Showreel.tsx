"use client";

import { useRef, useState } from "react";
import MarkAperture from "@/components/Common/MarkAperture/MarkAperture";
import { gsap, useGSAP, EASE, MEDIA } from "@/lib/animations";
import { ANCHORS, apertureDolly, cameraForElement, cameraInside } from "@/lib/mark";
import { MEDIA as SITE_MEDIA } from "@/lib/constants";
import { useInViewVideo } from "@/hooks/useInViewVideo";
import styles from "./Showreel.module.css";

/** Cut points of the temporary montage (seconds) and what each shot shows. */
const CHAPTERS = [
  { at: 0, label: "Sketch" },
  { at: 2.5, label: "Illustrate" },
  { at: 5, label: "Typeset" },
  { at: 7.5, label: "Focus" },
  { at: 10, label: "Build" },
  { at: 12.5, label: "Colour" },
  { at: 15, label: "Ink" },
];

/**
 * Scene 03 — Showreel.
 * The reel first plays *inside the strokes* of the logo — a stencil cut out of
 * the dark. Scrolling flies the camera into the D's upright until the stroke
 * becomes the screen. Custom transport: play / pause, chapter and progress.
 */
export default function Showreel() {
  const root = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);

  useInViewVideo(videoRef, { lazySrc: SITE_MEDIA.showreel.src, rootMargin: "60% 0px", shouldPlay: () => !userPaused.current });

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = SITE_MEDIA.showreel.src;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const onTime = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    let idx = 0;
    CHAPTERS.forEach((c, i) => {
      if (v.currentTime >= c.at) idx = i;
    });
    setChapter((prev) => (prev === idx ? prev : idx));
  };

  useGSAP(
    () => {
      const el = root.current!;
      const svg = svgRef.current!;
      const q = gsap.utils.selector(el);
      const slot = q("[data-slot]")[0] as HTMLElement;
      const dolly = apertureDolly(
        svg,
        () => cameraForElement(slot, svg),
        (w, h) => cameraInside(ANCHORS.stroke, w, h, 36),
      );
      const onResize = () => dolly.measure();
      window.addEventListener("resize", onResize);

      const mm = gsap.matchMedia();
      mm.add(MEDIA, (ctx) => {
        const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        gsap.set(q("[data-ui]"), { autoAlpha: 0, y: 20 });

        gsap
          .timeline({
            defaults: { ease: EASE.drift },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: desktop ? "+=200%" : "+=140%",
              scrub: desktop ? 0.6 : true,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: () => dolly.measure(),
            },
          })
          .to(q('[data-word="show"]'), { xPercent: -70, opacity: 0, duration: 0.4 }, 0)
          .to(q('[data-word="reel"]'), { xPercent: 70, opacity: 0, duration: 0.4 }, 0)
          .to(q("[data-kicker]"), { opacity: 0, duration: 0.15 }, 0)
          .to(dolly.state, { t: 1, duration: 0.7, ease: "power1.in", onUpdate: dolly.render }, 0.05)
          .fromTo(q("[data-media]"), { scale: 1.3 }, { scale: 1, duration: 0.75 }, 0)
          .to(svg, { autoAlpha: 0, duration: 0.05 }, 0.74)
          .to(q("[data-ui]"), { autoAlpha: 1, y: 0, duration: 0.15, stagger: 0.04 }, 0.8)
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
    <section id="showreel" ref={root} className={styles.section} data-surface="ink" aria-labelledby="showreel-title">
      <div className={styles.media} data-media="">
        <video
          ref={videoRef}
          className={styles.video}
          poster={SITE_MEDIA.showreel.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label="Canvas Digital showreel: painting, illustration, typography and studio footage"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={onTime}
        />
      </div>

      <MarkAperture ref={svgRef} mode="stencil" className={styles.aperture} />

      <div className={styles.inner}>
        <p className={`t-label ${styles.kicker}`} data-kicker="">
          Scene 03 — Showreel
        </p>
        <h2 id="showreel-title" className={styles.title}>
          <span data-word="show">Show</span>
          <span className={styles.slot} data-slot="" aria-hidden="true" />
          <span data-word="reel" className="t-serif">
            reel
          </span>
        </h2>
      </div>

      <div
        className={styles.hit}
        data-cursor="label"
        data-cursor-label={playing ? "Pause" : "Play"}
        onClick={toggle}
        aria-hidden="true"
      />

      <div className={styles.transport}>
        <button
          type="button"
          className={styles.control}
          onClick={toggle}
          aria-pressed={playing}
          data-cursor="hide"
          data-ui=""
        >
          <span className={styles.icon} data-playing={playing || undefined} aria-hidden="true">
            <i />
            <i />
          </span>
          <span>{playing ? "Pause" : "Play"} reel</span>
        </button>
        <p className={`t-label ${styles.chapter}`} data-ui="" aria-live="off">
          <span>{String(chapter + 1).padStart(2, "0")}</span>
          <span key={chapter} className={styles.chapterName}>
            {CHAPTERS[chapter].label}
          </span>
          <span className={styles.total}>/ {String(CHAPTERS.length).padStart(2, "0")}</span>
        </p>
        <span className={styles.track} data-ui="" aria-hidden="true">
          <span ref={progressRef} className={styles.progress} />
        </span>
      </div>
    </section>
  );
}
