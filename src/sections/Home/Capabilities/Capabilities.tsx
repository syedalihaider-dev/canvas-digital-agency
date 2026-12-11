"use client";

import { Fragment, useRef, useState } from "react";
import Image from "next/image";
import { CAPABILITIES, OUTCOMES } from "@/data/capabilities";
import { gsap, useGSAP, ScrollTrigger, EASE, MEDIA } from "@/lib/animations";
import { cx } from "@/lib/utils";
import styles from "./Capabilities.module.css";

/** One image per practice, shown as mark-shaped chips inside its marquee. */
const CHIPS: Record<string, string[]> = {
  brand: ["/images/scenes/sketch.jpg", "/images/work/Branding.png"],
  experience: ["/images/work/Website-UI-UX.jpg", "/images/scenes/colour.jpg"],
  technology: ["/images/scenes/frame.jpg", "/images/work/MobileApp-Works-Section-Images.jpg"],
  growth: ["/images/scenes/exhibit.jpg", "/images/scenes/prime.jpg"],
};

/**
 * Scene 07 — Capabilities.
 * Four practices as four lines of moving type. The lines run in opposite
 * directions and react to how hard you scroll (speed and shear); point at or
 * tap a line and it stops to talk — inverting to ink and opening its brief.
 */
export default function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        const rows = q("[data-row]") as HTMLElement[];
        const loops = rows.map((row, i) => {
          const track = row.querySelector("[data-track]");
          const left = i % 2 === 0;
          return gsap.fromTo(
            track,
            { xPercent: left ? 0 : -50 },
            { xPercent: left ? -50 : 0, duration: 34 + i * 4, ease: "none", repeat: -1 },
          );
        });

        // Rows pause their loop while off screen.
        const visibility = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => loops.forEach((l) => (self.isActive ? l.resume() : l.pause())),
        });

        // Scroll velocity → speed and shear.
        const shear = gsap.quickTo(q("[data-track]"), "skewX", { duration: 0.6, ease: "power3" });
        const speed = { v: 1 };
        const applySpeed = () =>
          loops.forEach((l, i) => l.timeScale(rows[i].hasAttribute("data-open") ? 0.12 : speed.v));
        const velocity = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            shear(gsap.utils.clamp(-10, 10, v / -220));
            gsap.to(speed, {
              v: 1 + Math.min(Math.abs(v) / 260, 6),
              duration: 0.2,
              overwrite: true,
              onUpdate: applySpeed,
              onComplete: () => {
                gsap.to(speed, { v: 1, duration: 1.2, ease: EASE.settle, onUpdate: applySpeed });
                shear(0);
              },
            });
          },
        });

        // Each row enters from its own side.
        rows.forEach((row, i) => {
          gsap.from(row, {
            xPercent: i % 2 === 0 ? -18 : 18,
            opacity: 0,
            ease: EASE.drift,
            scrollTrigger: { trigger: row, start: "top 100%", end: "top 60%", scrub: true },
          });
        });

        gsap.from(q("[data-outcome]"), {
          yPercent: 100,
          stagger: 0.1,
          duration: 1.1,
          scrollTrigger: { trigger: q(`.${styles.outcomes}`)[0], start: "top 85%" },
        });

        const sync = () => applySpeed();
        el.addEventListener("cd:capability", sync);
        return () => {
          el.removeEventListener("cd:capability", sync);
          visibility.kill();
          velocity.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const toggle = (key: string | null) => {
    setOpen(key);
    // Let the motion layer re-read which row is open.
    queueMicrotask(() => root.current?.dispatchEvent(new Event("cd:capability")));
  };

  return (
    <section id="capabilities" ref={root} className={styles.section} data-surface="paper" aria-labelledby="capabilities-title">
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className="t-label">Scene 07 — Capabilities</p>
          <h2 id="capabilities-title" className={styles.title}>
            Four practices. <em className="t-serif">One conversation.</em>
          </h2>
          <p className={styles.lede}>
            Strategy, craft and code sit at the same table — so the identity, the website and the campaign are designed
            as one piece of work.
          </p>
        </header>
      </div>

      <ul className={styles.rows} onPointerLeave={() => toggle(null)}>
        {CAPABILITIES.map((cap, i) => {
          const isOpen = open === cap.key;
          const sequence = (
            <>
              <span className={styles.word}>{cap.name}</span>
              {cap.skills.map((skill, s) => (
                <Fragment key={skill}>
                  {s % 2 === 0 && (
                    <span className={styles.chip}>
                      <Image src={CHIPS[cap.key][(s / 2) % 2]} alt="" fill sizes="10vw" className={styles.chipImg} />
                    </span>
                  )}
                  <span className={styles.skill}>{skill}</span>
                  <span className={styles.dot} />
                </Fragment>
              ))}
            </>
          );
          return (
            <li
              key={cap.key}
              className={cx(styles.row, isOpen && styles.isOpen)}
              data-row=""
              data-open={isOpen || undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && toggle(cap.key)}
            >
              <button
                type="button"
                className={styles.rowButton}
                aria-expanded={isOpen}
                aria-controls={`cap-${cap.key}`}
                onClick={() => toggle(isOpen ? null : cap.key)}
                data-cursor="hide"
              >
                <span className="sr-only">{cap.name}</span>
                <span className={styles.marquee} aria-hidden="true">
                  <span className={styles.track} data-track="">
                    <span className={styles.seq}>{sequence}</span>
                    <span className={styles.seq}>{sequence}</span>
                  </span>
                </span>
              </button>
              <div id={`cap-${cap.key}`} className={styles.brief} role="region" aria-label={cap.name}>
                <div className={styles.briefInner}>
                  <span className="t-label">{String(i + 1).padStart(2, "0")} — {cap.name}</span>
                  <p>{cap.statement}</p>
                  <ul>
                    {cap.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className={styles.inner}>
        <div className={styles.outcomes}>
          <p className="t-label">Everything points to</p>
          <ul>
            {OUTCOMES.map((o) => (
              <li key={o} className={styles.outcomeMask}>
                <span data-outcome="">
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                  {o}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
