"use client";

import { useEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/animations";

/**
 * Plays a muted, looping background video only while it is on screen and the
 * tab is visible. Under reduced motion it never autoplays (the poster stays).
 * Optionally defers loading the source until the element is near the viewport.
 */
export function useInViewVideo(ref: RefObject<HTMLVideoElement | null>, opts: { lazySrc?: string; rootMargin?: string; shouldPlay?: () => boolean } = {}) {
  const { lazySrc, rootMargin = "200px 0px" } = opts;
  // Read through a ref so a fresh callback each render does not re-subscribe.
  const shouldPlay = useRef(opts.shouldPlay);
  useEffect(() => {
    shouldPlay.current = opts.shouldPlay;
  });

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    const reduced = prefersReducedMotion();
    let visible = false;

    const sync = () => {
      if (!reduced && visible && document.visibilityState === "visible") {
        if (lazySrc && !video.getAttribute("src")) video.src = lazySrc;
        if (shouldPlay.current?.() ?? true) video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin },
    );
    io.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [ref, lazySrc, rootMargin]);
}
