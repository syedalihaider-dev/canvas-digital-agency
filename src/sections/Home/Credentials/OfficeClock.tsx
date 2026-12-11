"use client";

import { useSyncExternalStore } from "react";

/* A shared minute clock: one interval for every OfficeClock on the page. */
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 15_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => now;
// The server can't know the visitor's "now": render a placeholder there.
const getServerSnapshot = () => 0;

/** Local time in an office's time zone, rendered client-side only. */
export default function OfficeClock({ timeZone }: { timeZone: string }) {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const label = time
    ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(time)
    : "--:--";
  return <time suppressHydrationWarning>{label}</time>;
}
