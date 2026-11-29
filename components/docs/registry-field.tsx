"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { prefersReducedMotion, subscribeReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";
import { NAMESPACE } from "@/lib/site";

/*
 * The Cobalt field for the home hero. Raw registry JSON streams in from the
 * left on an 8 by 16 glyph cell, funnels into the CLI boundary, and resolves
 * on the right as plain component names you can pick. The picked name drives
 * the install command beside it.
 */

const CELL_W = 8;
const CELL_H = 16;
const DEFAULT_ROW_STEP = 3; // cells between resolved rows; CSS --row-step tightens it on small screens
const FIRST_ROW = 5; // cell row of the first resolved name
const RAMP = " .:-=+*#%@";
const FPS = 30;

type Item = { slug: string; title: string };

type Props = {
  items: Item[];
  selected: string;
  onSelect: (slug: string) => void;
};

/** Hash-based value noise: smooth, cheap, deterministic. */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Column of the CLI boundary for a given width, snapped to the cell. */
function boundaryCol(cols: number) {
  return Math.round(cols * (cols < 56 ? 0.3 : 0.43));
}

export function RegistryField({ items, selected, onSelect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const selectedRef = useRef(selected);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    selectedRef.current = selected;
    redrawRef.current();
  }, [selected]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cols = 0;
    let rows = 0;
    let hair = 0;
    let step = DEFAULT_ROW_STEP;
    let raf = 0;
    let last = 0;
    let t = 0;
    let visible = true;
    let reduced = prefersReducedMotion();
    let pointer: { x: number; y: number } | null = null;
    let palette = readPalette();
    let font = "";

    function readPalette() {
      const cs = getComputedStyle(wrap!);
      const v = (name: string) => cs.getPropertyValue(name).trim();
      return {
        levels: [v("--color-glyph-1"), v("--color-glyph-2"), v("--color-glyph-3"), v("--color-glyph-4")],
        deep: v("--color-accent-deep") || v("--color-signal"),
      };
    }

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cols = Math.floor(rect.width / CELL_W);
      rows = Math.floor(rect.height / CELL_H);
      hair = boundaryCol(cols);
      // Spread the resolved rows over the field's height: 2 cells on phones, up to 4 on tall screens.
      step = Math.max(2, Math.min(4, Math.floor((rows - FIRST_ROW - 2) / Math.max(1, items.length - 1)))) || DEFAULT_ROW_STEP;
      wrap!.style.setProperty("--row-step", String(step));
      canvas!.width = Math.round(rect.width * dpr);
      canvas!.height = Math.round(rect.height * dpr);
      canvas!.style.width = `${rect.width}px`;
      canvas!.style.height = `${rect.height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      font = `400 11px ${getComputedStyle(canvas!).fontFamily}`;
      wrap!.style.setProperty("--field-hair", `${hair * CELL_W}px`);
    }

    function draw() {
      const sel = items.findIndex((i) => i.slug === selectedRef.current);
      ctx!.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      ctx!.font = font;
      ctx!.textBaseline = "top";

      const rowYs = items.map((_, i) => FIRST_ROW + i * step);
      // Raw side: streams funnel toward their row as they near the boundary.
      for (let y = 2; y < rows; y++) {
        for (let x = 0; x < hair; x++) {
          const near = x / hair; // 0 at the raw edge, 1 at the CLI
          const spread = 0.7 + 5.5 * (1 - near);
          let s = 0;
          let mine = -1;
          for (let i = 0; i < rowYs.length; i++) {
            const d = y - rowYs[i];
            const k = Math.exp(-(d * d) / (2 * spread * spread));
            if (k > s) {
              s = k;
              mine = i;
            }
          }
          const n = noise(x * 0.18 - t * 2.4, y * 0.42 + t * 0.15);
          let level = s * (0.25 + 0.85 * n) * (0.35 + 0.75 * near);
          if (mine === sel) level *= 1.35;
          if (pointer) {
            const dx = (x - pointer.x) / 7;
            const dy = (y - pointer.y) / 3.5;
            const r = dx * dx + dy * dy;
            if (r < 1) level += 0.35 * (1 - r);
          }
          const idx = Math.min(RAMP.length - 1, Math.floor(level * RAMP.length));
          if (idx <= 0) continue;
          const tone = Math.min(3, Math.floor((idx / RAMP.length) * 4));
          ctx!.fillStyle = mine === sel && idx >= RAMP.length - 3 ? palette.deep : palette.levels[tone];
          ctx!.fillText(RAMP[idx], x * CELL_W, y * CELL_H + 2);
        }
      }

      // The payload each stream carries, drifting toward the CLI.
      for (let i = 0; i < items.length; i++) {
        const text = `"${items[i].slug}.json"`;
        const span = hair + text.length;
        const start = Math.floor(((t * 6 + i * 23) % span) - text.length);
        const y = rowYs[i] + (i % 2 === 0 ? -1 : 1) * Math.max(0, Math.round((1 - Math.max(0, start) / hair) * 2));
        if (y < 2 || y >= rows) continue;
        ctx!.fillStyle = i === sel ? palette.deep : palette.levels[2];
        for (let c = 0; c < text.length; c++) {
          const x = start + c;
          if (x < 0 || x >= hair - 1) continue;
          ctx!.clearRect(x * CELL_W, y * CELL_H, CELL_W, CELL_H);
          ctx!.fillText(text[c], x * CELL_W, y * CELL_H + 2);
        }
      }
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / FPS) return;
      t += (now - (last || now)) / 1000;
      last = now;
      draw();
    }

    function start() {
      cancelAnimationFrame(raf);
      last = 0;
      if (reduced || !visible) {
        draw();
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    redrawRef.current = () => {
      if (reduced || !visible) draw();
    };

    resize();
    t = 2.6; // a composed still for reduced motion and the first paint
    wrap.dataset.field = "live";
    start();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(wrap);

    const stopReduced = subscribeReducedMotion(() => {
      reduced = prefersReducedMotion();
      start();
    });

    const theme = new MutationObserver(() => {
      palette = readPalette();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === "touch") return;
      const rect = wrap.getBoundingClientRect();
      pointer = { x: (e.clientX - rect.left) / CELL_W, y: (e.clientY - rect.top) / CELL_H };
    };
    const onLeave = () => {
      pointer = null;
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      theme.disconnect();
      stopReduced();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, [items]);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    let next: number | null = null;
    if (e.key in keys) next = (index + keys[e.key] + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    if (next === null) return;
    e.preventDefault();
    onSelect(items[next].slug);
    const target = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next];
    target?.focus();
  }

  return (
    <div ref={wrapRef} className="registry-field relative h-[22rem] select-none lg:h-[clamp(34rem,60svh,46rem)]" data-field="static">
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 font-mono" />

      <span aria-hidden="true" className="registry-field-hair absolute top-0 bottom-0 w-px bg-[var(--color-rule-2)]" />

      <p aria-hidden="true" className="absolute top-2 left-0 font-mono text-[11px] text-[var(--color-quiet)]">
        /r/{"{name}"}.json
      </p>
      <p id="registry-field-label" className="registry-field-label absolute top-1 font-heading text-sm font-medium text-[var(--color-quiet)]">
        Pick a component
      </p>

      <div role="radiogroup" aria-labelledby="registry-field-label" className="absolute inset-0 pointer-events-none">
        {items.map((item, i) => {
          const on = item.slug === selected;
          return (
            <button
              key={item.slug}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={item.title}
              tabIndex={on ? 0 : -1}
              onClick={() => onSelect(item.slug)}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={{ top: `calc((${FIRST_ROW} + ${i} * var(--row-step)) * ${CELL_H}px - 6px)` }}
              data-on={on || undefined}
              className="registry-row pointer-events-auto absolute right-0 flex h-7 items-center gap-3 pr-2 text-left font-mono text-[12px] text-[var(--color-ink-2)] outline-none lg:text-[13px]"
            >
              <span aria-hidden="true" className="registry-row-lead h-px w-4 shrink-0 bg-[var(--color-rule-2)] lg:w-6" />
              <span className="registry-row-name truncate px-2 py-0.5">
                <span className="registry-row-ns">{NAMESPACE}/</span>
                {item.slug}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
