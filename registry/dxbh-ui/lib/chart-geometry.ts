/**
 * Pure chart geometry for dxbh-ui's data components. No DOM, no dependencies.
 *
 * Coordinates live in a unit box: x and y both run 0..1, with y = 0 at the TOP.
 * The SVG multiplies by its viewBox, and HTML overlays (markers, the crosshair)
 * use the same fractions as percentages. That shared convention is why a round
 * HTML dot lands exactly on a line drawn in a stretched SVG.
 */

export type Point = { x: number; y: number };

export type Domain = { min: number; max: number };

/**
 * The value range a chart maps onto its height.
 *
 * Headroom is asymmetric on purpose: a little more room below than above, so a
 * rising trend never kisses the top edge and its low points don't sit on the
 * axis. `extra` values (a benchmark, a target) are folded in so a reference
 * line is never clipped. When every value is non-negative the floor stays at 0.
 */
export function chartDomain(
  series: number[][],
  extra: number[] = [],
  { below = 0.2, above = 0.15 }: { below?: number; above?: number } = {},
): Domain {
  const values = [...series.flat(), ...extra].filter(Number.isFinite);
  if (values.length === 0) return { min: 0, max: 1 };

  let min = Math.min(...values);
  let max = Math.max(...values);

  if (min === max) {
    // A flat line sits in the middle instead of collapsing onto an edge.
    const pad = Math.abs(min) || 1;
    return { min: min - pad, max: max + pad };
  }

  const range = max - min;
  min -= range * below;
  max += range * above;

  if (min < 0 && values.every((v) => v >= 0)) min = 0;

  return { min, max };
}

/** Map one value to a 0..1 y fraction (0 = top). */
export function valueToY(value: number, domain: Domain): number {
  const span = domain.max - domain.min || 1;
  return 1 - (value - domain.min) / span;
}

/** The x fraction of point `index` in a series of `count` points. */
export function indexToX(index: number, count: number): number {
  return count <= 1 ? 0.5 : index / (count - 1);
}

/** Map a series to unit-box points spread evenly across x. */
export function seriesToPoints(values: number[], domain: Domain): Point[] {
  return values.map((v, i) => ({ x: indexToX(i, values.length), y: valueToY(v, domain) }));
}

const fmt = (n: number) => Number(n.toFixed(2));

/**
 * A smooth path through the points: Catmull-Rom converted to cubic Béziers, so
 * a trend reads as a trend and not a zigzag. Scaled to `width × height`. A
 * single point becomes a flat line across the box.
 */
export function smoothPath(points: Point[], width: number, height: number): string {
  if (points.length === 0) return "";
  const p = points.map((pt) => ({ x: pt.x * width, y: pt.y * height }));
  if (p.length === 1) return `M0 ${fmt(p[0].y)} L${fmt(width)} ${fmt(p[0].y)}`;

  let d = `M${fmt(p[0].x)} ${fmt(p[0].y)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
  }
  return d;
}

/** Close a smooth line down to the baseline so it can be filled as an area. */
export function areaPath(points: Point[], width: number, height: number): string {
  const line = smoothPath(points, width, height);
  if (!line) return "";
  const firstX = points.length === 1 ? 0 : points[0].x * width;
  const lastX = points.length === 1 ? width : points[points.length - 1].x * width;
  return `${line} L${fmt(lastX)} ${fmt(height)} L${fmt(firstX)} ${fmt(height)} Z`;
}

/** Index of the point nearest a 0..1 x fraction. Used by pointer scrubbing. */
export function nearestIndex(fraction: number, count: number): number {
  if (count <= 1) return 0;
  if (!Number.isFinite(fraction)) return 0;
  const clamped = Math.min(Math.max(fraction, 0), 1);
  return Math.round(clamped * (count - 1));
}

/**
 * Which x labels to print under a chart: all of them when they fit, otherwise
 * an evenly spaced subset that always includes the first and the last.
 */
export function axisIndices(count: number, max = 6): number[] {
  if (count <= 0) return [];
  if (count <= max) return Array.from({ length: count }, (_, i) => i);
  if (max <= 1) return [count - 1];
  const picks = new Set<number>();
  for (let i = 0; i < max; i++) picks.add(Math.round((i * (count - 1)) / (max - 1)));
  return [...picks];
}

/** Clamp a share to 0..100 for bars and meters. Non-finite values become 0. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 100);
}
