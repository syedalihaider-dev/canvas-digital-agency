"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Common/Logo/Logo";
import { MAIN_NAV, PROJECT_CTA, SECONDARY_NAV } from "@/data/navigation";
import { COMPANY, OFFICES, SOCIAL_LINKS } from "@/lib/constants";
import { gsap, useGSAP, EASE, ScrollTrigger, onIntroComplete } from "@/lib/animations";
import { lockScroll } from "@/lib/scroll";
import { cx } from "@/lib/utils";
import styles from "./Header.module.css";

type Surface = "ink" | "paper" | "yellow";

export default function Header() {
  const root = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [surface, setSurface] = useState<Surface>("ink");
  const [hidden, setHidden] = useState(false);

  /* Entrance + menu timeline ------------------------------------------------ */
  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      gsap.set(q(`.${styles.bar} > *`), { yPercent: -120, opacity: 0 });
      const unsubscribe = onIntroComplete(
        contextSafe!(() => {
          gsap.to(q(`.${styles.bar} > *`), { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.08, delay: 0.5 });
        }),
      );

      const panel = menuRef.current!;
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: EASE.wipe } })
        .set(panel, { visibility: "visible" })
        .fromTo(panel, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8 })
        .from(q(`.${styles.navLink}`), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: EASE.reveal }, 0.3)
        .from(q(`.${styles.menuAside} > *`), { opacity: 0, y: 24, duration: 0.7, stagger: 0.06, ease: EASE.reveal }, 0.45);

      // Hide on scroll down, reveal on scroll up (only once past the hero fold).
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const past = self.scroll() > window.innerHeight * 0.6;
          setHidden(past && self.direction === 1);
        },
      });

      return () => {
        unsubscribe();
        st.kill();
      };
    },
    { scope: root },
  );

  /* Surface detection: whichever section sits under the header decides its ink. */
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-surface]"));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSurface((entry.target as HTMLElement).dataset.surface as Surface);
        }
      },
      { rootMargin: "0px 0px -96% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  /* Menu open/close ------------------------------------------------------- */
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    lockScroll(open);
    if (open) {
      tl.timeScale(1).play();
      const first = menuRef.current?.querySelector<HTMLElement>("a, button");
      first?.focus({ preventScroll: true });
    } else if (tl.progress() > 0) {
      tl.timeScale(1.6).reverse();
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !menuRef.current) return;
      // Keep focus inside the menu (toggle button included).
      const focusables = [
        toggleRef.current!,
        ...Array.from(menuRef.current.querySelectorAll<HTMLElement>("a[href], button")),
      ];
      const index = focusables.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? index - 1 : index + 1;
      if (next < 0 || next >= focusables.length) {
        event.preventDefault();
        focusables[(next + focusables.length) % focusables.length].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const theme: Surface = open ? "yellow" : surface;

  return (
    <header
      ref={root}
      className={cx(styles.header, hidden && !open && styles.isHidden)}
      data-theme={theme}
      data-open={open || undefined}
    >
      <div className={styles.bar}>
        <Link href="/" className={styles.logo} aria-label="Canvas Digital — home" onClick={close}>
          <Logo />
        </Link>

        <Link href={PROJECT_CTA.href} className={styles.cta} onClick={close} data-cursor="hide">
          <span className={styles.ctaLabel}>{PROJECT_CTA.label}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.ctaArrow}>
            <path d="M3 13L13 3M13 3H5M13 3v8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
          data-cursor="hide"
        >
          <span className={styles.toggleText} aria-hidden="true">
            <span>Menu</span>
            <span>Close</span>
          </span>
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className={styles.toggleIcon} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div
        ref={menuRef}
        id="site-menu"
        className={styles.menu}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        inert={!open}
      >
        <nav className={styles.menuNav} aria-label="Main">
          <ul>
            {MAIN_NAV.map((item) => (
              <li key={item.label} className={styles.navItem}>
                <a
                  href={item.href}
                  className={styles.navLink}
                  onClick={close}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className={styles.navLabel}>{item.label}</span>
                  <span className={`t-label ${styles.navNote}`}>{item.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <aside className={styles.menuAside}>
          <div>
            <p className="t-label">New business</p>
            <a className={styles.menuEmail} href={`mailto:${COMPANY.email}`}>
              {COMPANY.email}
            </a>
          </div>
          <div>
            <p className="t-label">Offices</p>
            <ul className={styles.menuOffices}>
              {OFFICES.map((o) => (
                <li key={o.city}>
                  {o.city}, {o.countryCode}
                  {o.role === "Headquarters" ? <em> — HQ</em> : null}
                </li>
              ))}
            </ul>
          </div>
          <ul className={styles.menuSecondary}>
            {[...SECONDARY_NAV, ...SOCIAL_LINKS.map((s) => ({ ...s, note: "", external: true }))].map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label}
                  {item.note ? <span className="t-label"> {item.note}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </header>
  );
}
