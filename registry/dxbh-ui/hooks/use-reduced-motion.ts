"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * True when the viewer asked for less motion: the OS setting, or a
 * `data-reduce-motion` attribute on <html> (an in-app accessibility toggle).
 * Safe to call anywhere; false on the server.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.hasAttribute("data-reduce-motion")) return true;
  return typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches;
}

/** Calls `onChange` when either signal changes. */
export function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = typeof window.matchMedia === "function" ? window.matchMedia(QUERY) : null;
  media?.addEventListener("change", onChange);
  const observer =
    typeof MutationObserver === "undefined"
      ? null
      : new MutationObserver(onChange);
  observer?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-reduce-motion"] });
  return () => {
    media?.removeEventListener("change", onChange);
    observer?.disconnect();
  };
}

/**
 * Whether to swap movement for a cross-fade or an instant change. Renders
 * `false` on the server and during hydration, then the real value.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
}
