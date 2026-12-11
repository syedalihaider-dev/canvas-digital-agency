"use client";

import { useRef } from "react";
import Image from "next/image";
import SlantPanels, { slantPanelsOpen } from "@/components/Common/SlantPanels/SlantPanels";
import { gsap, useGSAP, SplitText, EASE, MEDIA } from "@/lib/animations";
import { COMPANY, OFFICES } from "@/lib/constants";
import styles from "./BrandStatement.module.css";

/** A swatch cut in the shape of the mark, opened inside the running text. */
function Swatch({ src }: { src: string }) {
  return (
    <span className={styles.swatch} data-swatch="" aria-hidden="true">
      <span className={styles.swatchShape}>
        <Image src={src} alt="" fill sizes="(max-width: 900px) 18vw, 9vw" className={styles.swatchImg} />
      </span>
    </span>
  );
}

/**
 * Scene 02 — Who we are.
 * An editorial spread. The agency's own words surface through masks as you
 * read, and swatches of work open inside the sentences, pushing the type
 * aside. The scene ends with the brackets closing across the page along the
 * C's slant, delivering the reader into the dark of the showreel.
 */
export default function BrandStatement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(MEDIA, (ctx) => {
        const { reduce, desktop } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        const split = SplitText.create(q("[data-manifesto]"), { type: "words", mask: "words" });
        const closing = SplitText.create(q("[data-closing]"), { type: "lines", mask: "lines" });
        const swatches = q("[data-swatch]") as HTMLElement[];

        gsap.set(split.words, { yPercent: 105 });
        gsap.set(swatches, { width: 0 });
        gsap.set(closing.lines, { yPercent: 110 });
        gsap.set(q("[data-fact]"), { opacity: 0, y: 24 });
        gsap.set(q("[data-stretch]"), { "--w": 62 });

        const tl = gsap.timeline({
          defaults: { ease: EASE.drift },
          scrollTrigger: desktop
            ? { trigger: el, start: "top top", end: "+=240%", scrub: 0.5, pin: true, anticipatePin: 1 }
            : { trigger: q("[data-manifesto]")[0], start: "top 85%", end: "bottom 35%", scrub: true },
        });

        // Words surface in reading order; swatches open where they sit, pushing the line apart.
        tl.to(split.words, { yPercent: 0, stagger: 0.02, duration: 0.12, ease: EASE.settle }, 0);
        const span = split.words.length * 0.02;
        swatches.forEach((sw, i) => {
          const at = ((i + 1) / (swatches.length + 1)) * span;
          tl.to(sw, { width: "1.2em", duration: 0.16, ease: EASE.wipe }, at).fromTo(
            sw.querySelector("img"),
            { scale: 1.6 },
            { scale: 1, duration: 0.3 },
            at,
          );
        });
        tl.to(q("[data-stretch]"), { "--w": 125, duration: 0.2, ease: EASE.settle }, span * 0.55)
          .to(q("[data-highlight]"), { backgroundSize: "100% 100%", duration: 0.14 }, span + 0.05);

        if (desktop) {
          slantPanelsOpen(gsap, q);
          tl.to(closing.lines, { yPercent: 0, stagger: 0.03, duration: 0.14, ease: EASE.settle }, span + 0.02)
            .to(q("[data-fact]"), { opacity: 1, y: 0, stagger: 0.03, duration: 0.12 }, span + 0.04)
            .to({}, { duration: 0.18 })
            // The brackets close: yellow leading edge, then the C, then the D.
            .to(q('[data-panel="edge"]'), { xPercent: 0, duration: 0.2, ease: EASE.wipe })
            .to(q('[data-panel="c"]'), { xPercent: 0, duration: 0.2, ease: EASE.wipe }, "<0.03")
            .to(q('[data-panel="d"]'), { xPercent: 0, duration: 0.2, ease: EASE.wipe }, "<0.04");
        } else {
          gsap.to(closing.lines, {
            yPercent: 0,
            stagger: 0.08,
            duration: 1.1,
            ease: EASE.reveal,
            scrollTrigger: { trigger: q("[data-closing]")[0], start: "top 88%" },
          });
          gsap.to(q("[data-fact]"), {
            opacity: 1,
            y: 0,
            stagger: 0.06,
            duration: 1,
            scrollTrigger: { trigger: q(`.${styles.facts}`)[0], start: "top 92%" },
          });
        }

        return () => {
          split.revert();
          closing.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className={styles.section} data-surface="paper" aria-labelledby="about-title">
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id="about-title" className="t-label">
            Scene 02 — Who we are
          </h2>
          <p className={`t-label ${styles.affiliation}`}>
            A business unit of {COMPANY.parent} — a {COMPANY.group} company
          </p>
        </header>

        <p className={styles.manifesto} data-manifesto="">
          We are a one-stop team of digital marketing <Swatch src="/images/scenes/sketch.jpg" /> &amp;{" "}
          <span className={styles.stretch} data-stretch="">
            branding
          </span>{" "}
          experts, built to grow businesses <Swatch src="/images/scenes/colour.jpg" />, increase brand reach and
          drive <Swatch src="/images/scenes/palette.jpg" /> sales.
        </p>

        <div className={styles.closing}>
          <p className={styles.closingText} data-closing="">
            We assure quality and ensure there are zero compromises. Let&rsquo;s come together to bring your dreams{" "}
            <mark className={styles.highlight} data-highlight="">
              on canvas
            </mark>{" "}
            and start working on the next masterpiece.
          </p>
          <a className={styles.profile} href={COMPANY.companyProfileUrl} target="_blank" rel="noopener noreferrer">
            <span>Company profile</span>
            <span className="t-label">PDF ↗</span>
          </a>
        </div>

        <ul className={styles.facts}>
          <li data-fact="">
            <span className="t-label">Headquarters</span>
            <strong>{OFFICES[0].city}</strong>
          </li>
          <li data-fact="">
            <span className="t-label">Offices</span>
            <strong>USA · UK · Pakistan</strong>
          </li>
          <li data-fact="">
            <span className="t-label">Part of</span>
            <strong>{COMPANY.group}</strong>
          </li>
        </ul>
      </div>

      <SlantPanels className={styles.panels} />
    </section>
  );
}
