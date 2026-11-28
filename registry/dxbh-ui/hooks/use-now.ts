"use client";

import { useSyncExternalStore } from "react";

type Ticker = { listeners: Set<() => void>; timer: ReturnType<typeof setTimeout> | undefined };

// One timer per interval, shared by every component that asks for it.
const tickers = new Map<number, Ticker>();

function schedule(interval: number, ticker: Ticker) {
  // Tick on the boundary (every whole second, minute...) so clocks that read
  // the same interval change together.
  const delay = interval - (Date.now() % interval);
  ticker.timer = setTimeout(() => {
    for (const listener of ticker.listeners) listener();
    schedule(interval, ticker);
  }, delay);
}

function subscribeTo(interval: number) {
  return (onTick: () => void) => {
    let ticker = tickers.get(interval);
    if (!ticker) {
      ticker = { listeners: new Set(), timer: undefined };
      tickers.set(interval, ticker);
      schedule(interval, ticker);
    }
    ticker.listeners.add(onTick);
    return () => {
      const current = tickers.get(interval);
      if (!current) return;
      current.listeners.delete(onTick);
      if (current.listeners.size === 0) {
        clearTimeout(current.timer);
        tickers.delete(interval);
      }
    };
  };
}

type Store = { subscribe: (onTick: () => void) => () => void; snapshot: () => number };
const stores = new Map<number, Store>();

function storeFor(interval: number): Store {
  let store = stores.get(interval);
  if (!store) {
    store = {
      subscribe: subscribeTo(interval),
      // Flooring keeps repeated reads equal between ticks.
      snapshot: () => Math.floor(Date.now() / interval) * interval,
    };
    stores.set(interval, store);
  }
  return store;
}

const getServerSnapshot = () => null;

/**
 * The current time in ms, floored to `intervalMs` and updated on each
 * boundary; `null` during server render and hydration so markup matches.
 * Render a server fallback (a `<time dateTime>`) when it is null.
 */
export function useNow(intervalMs = 1000): number | null {
  const { subscribe, snapshot } = storeFor(intervalMs);
  return useSyncExternalStore(subscribe, snapshot, getServerSnapshot);
}
