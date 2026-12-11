"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { SERVICES, SERVICE_GROUPS, type Service, type ServiceGroup } from "@/data/services";
import { PROJECT_CTA } from "@/data/navigation";
import { gsap, useGSAP, SplitText, EASE, MEDIA } from "@/lib/animations";
import { cx } from "@/lib/utils";
import styles from "./Services.module.css";

const BY_SLUG = new Map(SERVICES.map((s, i) => [s.slug, { service: s, index: i }]));

type ItemProps = {
  service: Service;
  index: number;
  group: ServiceGroup;
  active: boolean;
  onActivate: (index: number) => void;
};

function ServiceItem({ service, index, group, active, onActivate }: ItemProps) {
  const id = `service-${service.slug}`;
  return (
    <li id={id} className={cx(styles.item, styles[group.layout], active && styles.isActive)} data-item="">
      <button
        type="button"
        className={styles.name}
        aria-expanded={active}
        aria-controls={`${id}-detail`}
        onClick={() => onActivate(index)}
        onPointerEnter={(e) => e.pointerType === "mouse" && onActivate(index)}
        onFocus={() => onActivate(index)}
        data-cursor="hide"
      >
        <span className={cx("t-label", styles.index)}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.label} data-label="">
          {service.title}
        </span>
      </button>
      <div id={`${id}-detail`} className={styles.detail} role="region" aria-labelledby={id}>
        <div className={styles.detailInner}>
          <div className={styles.detailImage}>
            <Image src={service.image} alt={service.imageAlt} fill sizes="90vw" className={styles.detailImg} />
          </div>
          <p>{service.description}</p>
          <ul className={styles.tags}>
            {service.focus.map((f) => (
              <li key={f} className="t-label">
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

/**
 * Scene 04 — What we do.
 * A typographic poster of the nine disciplines, set in three movements that
 * each have their own typesetting and their own entrance: Say it (serif,
 * rising), Build it (expanded, sliding and widening), Grow it (condensed grid,
 * wiped in). Hovering a discipline lifts a preview, cut in the shape of the
 * mark, that follows the cursor; the caption bar carries the detail.
 */
export default function Services() {
  const root = useRef<HTMLElement>(null);
  const followRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const current = SERVICES[active];

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(MEDIA, (ctx) => {
        const { reduce, desktop } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        const head = SplitText.create(q("[data-head]"), { type: "lines", mask: "lines" });
        gsap.from(head.lines, {
          yPercent: 110,
          stagger: 0.08,
          duration: 1.2,
          scrollTrigger: { trigger: q("[data-head]")[0], start: "top 82%" },
        });

        // Say it — serif names rise letter by letter as the block is read.
        // No mask: the serif's descenders must never be clipped.
        const serif = SplitText.create(q(`.${styles.serif} [data-label]`), { type: "words,chars" });
        gsap.from(serif.chars, {
          yPercent: 60,
          opacity: 0,
          stagger: 0.012,
          ease: EASE.drift,
          scrollTrigger: { trigger: q('[data-group="say"]')[0], start: "top 80%", end: "center 55%", scrub: true },
        });

        // Build it — expanded names slide in from the right and widen as they land.
        // (scaleX, not font-stretch: re-wrapping would shift the layout below.)
        q(`.${styles.wide} [data-label]`).forEach((label: HTMLElement, i: number) => {
          gsap.fromTo(
            label,
            { xPercent: 40 + i * 12, scaleX: 0.55, transformOrigin: "100% 50%" },
            {
              xPercent: 0,
              scaleX: 1,
              ease: EASE.drift,
              scrollTrigger: { trigger: label, start: "top 98%", end: "top 55%", scrub: true },
            },
          );
        });

        // Grow it — the grid is wiped in cell by cell.
        gsap.fromTo(
          q(`.${styles.grid}`),
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            stagger: 0.15,
            ease: EASE.drift,
            scrollTrigger: { trigger: q('[data-group="grow"]')[0], start: "top 85%", end: "center 60%", scrub: true },
          },
        );

        // Group kickers mark each movement.
        q("[data-kicker]").forEach((k: HTMLElement) => {
          gsap.from(k, { y: 30, opacity: 0, duration: 1, scrollTrigger: { trigger: k, start: "top 90%" } });
        });

        let onMove: ((e: PointerEvent) => void) | null = null;
        if (desktop && followRef.current) {
          const follow = followRef.current;
          const fx = gsap.quickTo(follow, "x", { duration: 0.7, ease: "power3" });
          const fy = gsap.quickTo(follow, "y", { duration: 0.7, ease: "power3" });
          const rot = gsap.quickTo(follow, "rotate", { duration: 0.9, ease: "power3" });
          let lastX = 0;
          onMove = (e: PointerEvent) => {
            fx(e.clientX);
            fy(e.clientY);
            rot(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4));
            lastX = e.clientX;
          };
          window.addEventListener("pointermove", onMove, { passive: true });
        }

        return () => {
          if (onMove) window.removeEventListener("pointermove", onMove);
          head.revert();
          serif.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="services" ref={root} className={styles.section} data-surface="paper" aria-labelledby="services-title">
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className="t-label">Scene 04 — What we do</p>
          <h2 id="services-title" className={styles.title} data-head="">
            Every discipline your brand needs, <em className="t-serif">under one roof.</em>
          </h2>
        </header>

        <div className={styles.poster} data-list="">
          {SERVICE_GROUPS.map((group) => (
            <section key={group.key} className={cx(styles.group, styles[`g_${group.key}`])} data-group={group.key} aria-label={group.title}>
              <p className={styles.kicker} data-kicker="">
                <span className="t-serif">{group.kicker}</span>
                <span className="t-label">{group.title}</span>
              </p>
              <ul className={styles.list}>
                {group.slugs.map((slug) => {
                  const entry = BY_SLUG.get(slug)!;
                  return (
                    <ServiceItem
                      key={slug}
                      service={entry.service}
                      index={entry.index}
                      group={group}
                      active={active === entry.index}
                      onActivate={setActive}
                    />
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <aside className={styles.caption} aria-hidden="true">
          <span className={cx("t-label", styles.captionIndex)}>
            {String(active + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
          </span>
          <span key={current.slug} className={styles.captionText}>
            <strong>{current.title}.</strong> {current.description}
          </span>
          <a href={PROJECT_CTA.href} className={styles.captionCta} tabIndex={-1}>
            {PROJECT_CTA.label} ↗
          </a>
        </aside>
      </div>

      {/* Cursor preview — the active discipline seen through the mark's silhouette. */}
      <div ref={followRef} className={styles.follow} aria-hidden="true">
        <div className={styles.followShape}>
          {SERVICES.map((s, i) => (
            <Image
              key={s.slug}
              src={s.image}
              alt=""
              fill
              sizes="22vw"
              className={cx(styles.followImg, i === active && styles.followImgActive)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
