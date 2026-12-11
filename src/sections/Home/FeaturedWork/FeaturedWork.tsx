"use client";

import { useRef } from "react";
import Image from "next/image";
import SlantPanels, { slantPanelsClosed } from "@/components/Common/SlantPanels/SlantPanels";
import { PROJECTS, type Project } from "@/data/portfolio";
import { PROJECT_CTA } from "@/data/navigation";
import { gsap, useGSAP, ScrollTrigger, EASE, MEDIA } from "@/lib/animations";
import { cx } from "@/lib/utils";
import styles from "./FeaturedWork.module.css";

/** Each project gets its own room composition. */
const ROOMS = ["window", "tower", "split", "bracket"] as const;
type Room = (typeof ROOMS)[number];

function ProjectRoom({ project, index, room }: { project: Project; index: number; room: Room }) {
  const words = project.name.split(" ");
  return (
    <article className={cx(styles.room, styles[room])} data-room={room} aria-labelledby={`work-${project.slug}`}>
      <div className={styles.meta}>
        <span className="t-label">
          {String(index + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
        </span>
        <span className="t-label">{project.category}</span>
      </div>

      <h3 id={`work-${project.slug}`} className={styles.name} data-name="">
        {words.map((w) => (
          <span key={w} className={styles.word}>
            {w}
          </span>
        ))}
      </h3>
      {room === "tower" && (
        <p className={styles.echo} data-echo="" aria-hidden="true">
          {project.name}
        </p>
      )}

      <figure className={styles.frame} data-frame="">
        {room === "split" && <span className={styles.splitPanel} data-split="" aria-hidden="true" />}
        <div className={styles.media} data-media="">
          <Image
            src={project.image}
            alt={project.alt}
            width={project.width}
            height={project.height}
            sizes="(max-width: 900px) 80vw, 30vw"
            className={styles.img}
          />
        </div>
        {room === "bracket" && (
          <>
            <span className={cx(styles.corner, styles.bracketC)} data-bracket="c" aria-hidden="true" />
            <span className={cx(styles.corner, styles.bracketD)} data-bracket="d" aria-hidden="true" />
          </>
        )}
      </figure>
    </article>
  );
}

/**
 * Scene 05 — The work.
 * The paper of the services poster parts along the C's slant to reveal a dark
 * gallery. The gallery is a horizontal walk through four rooms, each composed
 * differently: a mark-shaped window, a tower, a split screen and a bracketed
 * frame. Mobile becomes a vertical walk with the same rooms simplified.
 */
export default function FeaturedWork() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const track = q("[data-track]")[0] as HTMLElement;
      const mm = gsap.matchMedia();

      mm.add(MEDIA.desktop, () => {
        slantPanelsClosed(gsap, q);
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const parting = () => window.innerHeight * 0.9;

        // One pin holds the scene for the parting and the whole walk.
        const hold = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${parting() + distance()}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        // 1. The paper parts — D first, then the C with its yellow edge.
        gsap
          .timeline({
            defaults: { ease: EASE.wipe },
            scrollTrigger: { trigger: el, start: "top top", end: () => `+=${parting()}`, scrub: 0.6, invalidateOnRefresh: true },
          })
          .to(q('[data-panel="d"]'), { xPercent: 101, duration: 0.5 }, 0)
          .to(q('[data-panel="c"]'), { xPercent: -101, duration: 0.5 }, 0.08)
          .to(q('[data-panel="edge"]'), { xPercent: -101, duration: 0.5 }, 0.16)
          .from(q("[data-intro] [data-rise]"), { yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.4, ease: EASE.settle }, 0.35);

        // 2. The walk — a linear pan that the rooms use as their container animation.
        // Absolute positions from the pin: relative offsets on a pinned trigger
        // would be pushed back by its own pin spacing.
        const walk = () => ({
          start: () => hold.start + parting(),
          end: () => hold.start + parting() + distance(),
          scrub: 0.8,
          invalidateOnRefresh: true,
        });
        const pan = gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: walk() });
        gsap.fromTo(q("[data-progress]"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: walk() });

        // Room choreography, driven by the walk.
        const inRoom = (room: HTMLElement, vars: ScrollTrigger.Vars = {}) => ({
          trigger: room,
          containerAnimation: pan,
          start: "left 85%",
          end: "left 20%",
          scrub: true,
          ...vars,
        });

        q("[data-room]").forEach((room: HTMLElement) => {
          const kind = room.dataset.room as Room;
          const frame = room.querySelector("[data-frame]");
          const media = room.querySelector("[data-media]");
          const img = room.querySelector("img");
          const words = room.querySelectorAll(`.${styles.word}`);
          const tl = gsap.timeline({ defaults: { ease: EASE.drift }, scrollTrigger: inRoom(room) });

          tl.fromTo(img, { scale: 1.4 }, { scale: 1 }, 0).from(words, { yPercent: 110, stagger: 0.08, duration: 0.6 }, 0.1);

          if (kind === "window") {
            tl.fromTo(frame, { scale: 0.35, rotate: -8 }, { scale: 1, rotate: 0 }, 0);
          } else if (kind === "tower") {
            tl.fromTo(media, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0);
            gsap.fromTo(
              room.querySelector("[data-echo]"),
              { yPercent: 30 },
              { yPercent: -30, ease: EASE.drift, scrollTrigger: inRoom(room, { start: "left right", end: "right left" }) },
            );
          } else if (kind === "split") {
            tl.fromTo(room.querySelector("[data-split]"), { xPercent: -101 }, { xPercent: 0 }, 0).fromTo(
              media,
              { clipPath: "inset(0% 0% 0% 100%)" },
              { clipPath: "inset(0% 0% 0% 0%)" },
              0.15,
            );
          } else if (kind === "bracket") {
            tl.fromTo(media, { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
              .fromTo(room.querySelector('[data-bracket="c"]'), { x: -120, y: -120, opacity: 0 }, { x: 0, y: 0, opacity: 1 }, 0)
              .fromTo(room.querySelector('[data-bracket="d"]'), { x: 120, y: 120, opacity: 0 }, { x: 0, y: 0, opacity: 1 }, 0);
          }
        });
      });

      mm.add(MEDIA.mobile, () => {
        q("[data-room]").forEach((room: HTMLElement) => {
          gsap
            .timeline({ defaults: { ease: EASE.drift }, scrollTrigger: { trigger: room, start: "top 85%", end: "top 30%", scrub: true } })
            .fromTo(room.querySelector("[data-media]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
            .fromTo(room.querySelector("img"), { scale: 1.3 }, { scale: 1 }, 0)
            .from(room.querySelectorAll(`.${styles.word}`), { yPercent: 110, stagger: 0.08 }, 0.2);
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} className={styles.section} data-surface="ink" aria-labelledby="work-title">
      <div className={styles.viewport}>
        <div className={styles.track} data-track="">
          <header className={styles.intro} data-intro="">
            <p className="t-label" data-rise="">
              Scene 05 — Selected work
            </p>
            <h2 id="work-title" className={styles.title} data-rise="">
              The <em className="t-serif">work</em>
            </h2>
            <p className={styles.lede} data-rise="">
              Identities, apps, animation and interfaces — four rooms from the studio&rsquo;s portfolio.
            </p>
            <p className={`t-label ${styles.hint}`} data-rise="" aria-hidden="true">
              Walk through <span>→</span>
            </p>
          </header>

          {PROJECTS.map((project, i) => (
            <ProjectRoom key={project.slug} project={project} index={i} room={ROOMS[i % ROOMS.length]} />
          ))}

          <aside className={styles.outro}>
            <p className={styles.outroText}>
              Your brand,
              <br />
              <em className="t-serif">in the next room?</em>
            </p>
            <a href={PROJECT_CTA.href} className={styles.outroLink}>
              {PROJECT_CTA.label} <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
        <span className={styles.progress} aria-hidden="true">
          <span data-progress="" />
        </span>
      </div>

      <SlantPanels className={styles.panels} />
    </section>
  );
}
