"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * A value only the browser can know (the URL, localStorage, the time zone)
 * without a hydration mismatch.
 *
 * The server and the hydrating client both render `serverValue`; React then
 * re-renders with `read()`. `subscribe` re-reads when the value can change
 * while the page is open.
 *
 * `read` must return the same value for the same state: a primitive, or a
 * cached object.
 */
export function useClientValue<T>(
  read: () => T,
  serverValue: T,
  subscribe: (onChange: () => void) => () => void = never,
): T {
  return useSyncExternalStore(subscribe, read, () => serverValue);
}

/** Subscribe to window events by name, for `useClientValue`'s third argument. */
export function onWindowEvents(...names: string[]) {
  return (onChange: () => void) => {
    for (const name of names) window.addEventListener(name, onChange);
    return () => {
      for (const name of names) window.removeEventListener(name, onChange);
    };
  };
}
