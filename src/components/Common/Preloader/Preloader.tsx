"use client";

import { useRef } from "react";
import Logo from "@/components/Common/Logo/Logo";
import { gsap, useGSAP, EASE, announceIntroComplete } from "@/lib/animations";
import { getLenis } from "@/lib/scroll";
import { OFFICES } from "@/lib/constants";
import styles from "./Preloader.module.css";

/** Upper bound on how long we wait for fonts before the band completes. */
const MAX_ASSET_WAIT = 2200;

/**
 * Cinematic intro built from the real logo geometry:
 *  1. the C is brushed in bar by bar, the D's blocks rise into place;
 *  2. CANVAS rises through masks;
 *  3. the yellow band sweeps right — DIGITAL (black) only becomes visible as
 *     the band passes behind it. The band waits on real readiness (fonts).
 *  4. the band floods the screen, then collapses into the hero's own yellow
 *     "Digitally" band, so the intro hands over to the page without a cut.
 *
 * Skipped for reduced motion and repeat visits (decided pre-paint in layout).
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const html = document.documentElement;
      if (html.dataset.intro !== "playing") {
        el.hidden = true;
        return;
      }

      try {
        sessionStorage.setItem("cd-intro", "1");
      } catch {
        /* storage unavailable — intro simply replays next visit */
      }

      const q = gsap.utils.selector(el);
      const flood = q(`.${styles.flood}`)[0] as HTMLElement;
      const [cTop, cStem, cBase] = q('[data-logo="mark-c"] > *');
      const dParts = q('[data-logo="mark-d"] > *');
      const letters = q("[data-logo-letter]");
      const band = q('[data-logo="band"]');
      const digital = q('[data-logo="word-digital"]');

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        el.hidden = true;
        getLenis()?.start();
        announceIntroComplete();
      };

      gsap.set([cTop, cBase], { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(cStem, { scaleY: 0, transformOrigin: "50% 0%" });
      gsap.set(dParts, { yPercent: 120, opacity: 0, transformOrigin: "50% 100%" });
      gsap.set(letters, { yPercent: 110, opacity: 0 });
      gsap.set(band, { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(digital, { opacity: 0 });
      gsap.set(flood, { clipPath: "inset(50% 50% 50% 50%)" });

      const build = gsap.timeline({ defaults: { ease: EASE.reveal } });
      build
        .to(q(`.${styles.meta}`), { opacity: 1, duration: 0.6, stagger: 0.08 }, 0)
        .to(cTop, { scaleX: 1, duration: 0.55, ease: EASE.wipe }, 0.1)
        .to(cStem, { scaleY: 1, duration: 0.55, ease: EASE.wipe }, 0.28)
        .to(cBase, { scaleX: 1, duration: 0.55, ease: EASE.wipe }, 0.46)
        .to(dParts, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.07 }, 0.4)
        .to(letters, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05 }, 0.75)
        .set(digital, { opacity: 1 }, 1.1)
        // Band sweeps most of the way while we wait for assets…
        .to(band, { scaleX: 0.72, duration: 0.9, ease: EASE.settle }, 1.1);

      const assetsReady = Promise.race([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise((resolve) => setTimeout(resolve, MAX_ASSET_WAIT)),
      ]);

      let exit: gsap.core.Timeline | null = null;
      let cancelled = false;

      Promise.all([assetsReady, build.then()]).then(() => {
        if (cancelled) return;
        const bandRect = (band[0] as Element).getBoundingClientRect();
        const target = document.querySelector<HTMLElement>("[data-hero-band]");
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const insetFor = (r: DOMRect) =>
          `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px)`;

        exit = gsap.timeline({ onComplete: finish });
        exit
          // …and completes once the page is ready.
          .to(band, { scaleX: 1, duration: 0.5, ease: EASE.wipe })
          .set(flood, { clipPath: insetFor(bandRect) })
          .to(q(`.${styles.stage}`), { opacity: 0, scale: 0.96, duration: 0.5, ease: EASE.wipe }, "+=0.15")
          .to(flood, { clipPath: "inset(0px 0px 0px 0px)", duration: 0.75, ease: EASE.wipe }, "<")
          .to(q(`.${styles.backdrop}`), { opacity: 0, duration: 0.01 });

        if (target) {
          // Collapse the flood into the hero band's exact rectangle.
          exit.to(flood, {
            clipPath: () => insetFor(target.getBoundingClientRect()),
            duration: 0.95,
            ease: EASE.wipe,
          });
        } else {
          exit.to(flood, { clipPath: "inset(0px 0px 100% 0px)", duration: 0.9, ease: EASE.wipe });
        }
      });

      // Never hold the page hostage: release it even if something stalls.
      const failsafe = window.setTimeout(finish, 8000);

      return () => {
        // Strict Mode re-runs this effect; only tear down, the remount replays.
        cancelled = true;
        window.clearTimeout(failsafe);
        build.kill();
        exit?.kill();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.preloader} data-preloader="" aria-hidden="true">
      <div className={styles.backdrop} />
      <div className={styles.stage}>
        <div className={styles.logo}>
          <Logo />
        </div>
        <p className={`t-label ${styles.meta} ${styles.metaTop}`}>Home of innovation &amp; design</p>
        <p className={`t-label ${styles.meta} ${styles.metaBottom}`}>
          {OFFICES.map((o) => o.city).join(" · ")}
        </p>
      </div>
      <div className={styles.flood} />
    </div>
  );
}
