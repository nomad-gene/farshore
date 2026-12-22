"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** false during SSR and the first client render, true after hydration. */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function useWebGL() {
  const hydrated = useHydrated();
  return useMemo(() => {
    if (!hydrated) return true;
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  }, [hydrated]);
}

/** Runs fn now and every `ms`, pausing while the tab is hidden. */
export function usePolling(fn: () => void, ms: number, enabled = true) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!enabled) return;
    const tick = () => document.visibilityState === "visible" && ref.current();
    ref.current();
    const t = setInterval(tick, ms);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [ms, enabled]);
}
