"use client";

import { gsap, useGSAP, MEDIA, EASE } from "@/lib/animations";

/**
 * Choreography for the server-rendered Credentials section. The lockup is
 * set like a title card (each line rising, the group's name widening into
 * place); board rows flip in like a departures board as they arrive.
 */
export default function CredentialsMotion({ rootId }: { rootId: string }) {
  useGSAP(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MEDIA, (ctx) => {
      if ((ctx.conditions as Record<string, boolean>).reduce) return;
      gsap
        .timeline({ scrollTrigger: { trigger: root, start: "top 70%" } })
        .from(q("[data-cred-line]"), { yPercent: 100, opacity: 0, duration: 1.1, stagger: 0.09, ease: EASE.reveal })
        .from(q("[data-cred-fade]"), { y: 30, opacity: 0, duration: 1 }, 0.4);

      q("[data-cred-row]").forEach((row: HTMLElement) => {
        gsap.from(row, {
          rotateX: -85,
          opacity: 0,
          transformOrigin: "50% 0%",
          transformPerspective: 900,
          duration: 0.9,
          ease: EASE.settle,
          scrollTrigger: { trigger: row, start: "top 92%" },
        });
      });
    });
    return () => mm.revert();
  });
  return null;
}
