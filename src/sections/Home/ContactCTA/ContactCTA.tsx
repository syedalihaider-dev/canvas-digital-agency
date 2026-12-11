"use client";

import { useRef } from "react";
import ContactForm from "./ContactForm";
import MarkAperture from "@/components/Common/MarkAperture/MarkAperture";
import { gsap, useGSAP, SplitText, EASE, MEDIA } from "@/lib/animations";
import { ANCHORS, apertureDolly, cameraForElement, cameraInside } from "@/lib/mark";
import { COMPANY, OFFICES } from "@/lib/constants";
import { useInViewVideo } from "@/hooks/useInViewVideo";
import styles from "./ContactCTA.module.css";

/**
 * Scene 10 — Rule with us.
 * The closing shot reverses the opening one: we start inside the painting
 * and the camera pulls back out through the gap between the brackets until
 * the canvas is a window in the dark again — and the invitation is written
 * beside it. The real contact form follows.
 */
export default function ContactCTA() {
  const root = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useInViewVideo(videoRef, { lazySrc: "/videos/hero-palette.mp4", rootMargin: "50% 0px" });

  useGSAP(
    () => {
      const el = root.current!;
      const svg = svgRef.current!;
      const q = gsap.utils.selector(el);
      const slot = q("[data-slot]")[0] as HTMLElement;
      const stage = q("[data-stage]")[0] as HTMLElement;
      // Reverse dolly: inside the gap → the mark at rest.
      const dolly = apertureDolly(
        svg,
        (w, h) => cameraInside(ANCHORS.gap, w, h, 1.6),
        () => cameraForElement(slot, svg),
      );
      const onResize = () => dolly.measure();
      window.addEventListener("resize", onResize);

      const mm = gsap.matchMedia();
      mm.add(MEDIA, (ctx) => {
        const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) {
          dolly.state.t = 1;
          dolly.render();
          return;
        }

        const split = SplitText.create(q("[data-cta-line]"), { type: "chars", mask: "chars" });
        gsap.set(split.chars, { yPercent: 110 });
        gsap.set(q(`.${styles.bandFill}`), { scaleX: 0 });
        gsap.set(q("[data-kicker]"), { opacity: 0, y: 20 });

        gsap
          .timeline({
            defaults: { ease: EASE.drift },
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: desktop ? "+=160%" : "+=120%",
              pin: true,
              scrub: desktop ? 0.6 : true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: () => dolly.measure(),
            },
          })
          .fromTo(dolly.state, { t: 0 }, { t: 1, duration: 0.6, ease: "power2.out", onUpdate: dolly.render }, 0)
          .fromTo(q("[data-media]"), { scale: 1 }, { scale: 1.12, duration: 0.6 }, 0)
          .to(q("[data-kicker]"), { opacity: 1, y: 0, duration: 0.15 }, 0.45)
          .to(split.chars, { yPercent: 0, stagger: 0.008, duration: 0.25, ease: EASE.settle }, 0.5)
          .to(q(`.${styles.bandFill}`), { scaleX: 1, duration: 0.2, ease: EASE.wipe }, 0.62)
          .to({}, { duration: 0.15 });

        gsap.from(q("[data-cta-fade]"), {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: q(`.${styles.grid}`)[0], start: "top 85%" },
        });

        return () => split.revert();
      });

      return () => {
        window.removeEventListener("resize", onResize);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section id="contact" ref={root} className={styles.section} data-surface="ink" aria-labelledby="contact-title">
      <div className={styles.stage} data-stage="">
        <div className={styles.media} data-media="">
          <video
            ref={videoRef}
            className={styles.video}
            poster="/videos/hero-palette-poster.jpg"
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
        </div>
        <MarkAperture ref={svgRef} className={styles.aperture} />

        <div className={styles.stageInner}>
          <div className={styles.slot} data-slot="" aria-hidden="true" />
          <div className={styles.titleWrap}>
            <p className={`t-label ${styles.kicker}`} data-kicker="">
              Scene 10 — Rule with us
            </p>
            <h2 id="contact-title" className={styles.title}>
              <span className={styles.line} data-cta-line="">
                Have a
              </span>
              <span className={styles.line}>
                <span className={styles.band}>
                  <span className={styles.bandFill} />
                  <span className={styles.bandText} data-cta-line="">
                    project
                  </span>
                </span>
              </span>
              <span className={styles.line} data-cta-line="">
                in mind<span className={styles.q}>?</span>
              </span>
            </h2>
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.side}>
            <p className={styles.note} data-cta-fade="">
              Send us a <em className="t-serif">note!</em>
            </p>
            <p className={styles.copy} data-cta-fade="">
              Tell us about your brand, your goals and your timeline. Every project starts with a conversation.
            </p>
            <a href={`mailto:${COMPANY.email}`} className={styles.email} data-cta-fade="">
              {COMPANY.email}
            </a>
            <dl className={styles.offices} data-cta-fade="">
              <div>
                <dt className="t-label">Headquarters</dt>
                <dd>
                  {OFFICES[0].city}, {OFFICES[0].country}
                </dd>
              </div>
              <div>
                <dt className="t-label">Regional &amp; operational</dt>
                <dd>
                  {OFFICES.slice(1)
                    .map((o) => `${o.city}, ${o.countryCode}`)
                    .join(" · ")}
                </dd>
              </div>
            </dl>
          </div>
          <div className={styles.formWrap} data-cta-fade="">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
