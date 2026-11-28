import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export type GalleryPhoto = {
  src: string;
  alt: string;
  /** Optional caption shown under the photo. */
  caption?: ReactNode;
};

/** Travel in px across the column's time in view: from (entering) to (leaving). */
export type ColumnDrift = { from: number; to: number };

export type ParallaxGalleryProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  photos: GalleryPhoto[];
  /** Number of columns. Photos are dealt round-robin. Defaults to 3. */
  columns?: number;
  /**
   * Drift per column, repeating. The default moves the middle column fastest
   * so the grid reads as depth rather than a slide.
   */
  drift?: ColumnDrift[];
  /** Render the image yourself (next/image, a CDN component). Defaults to <img>. */
  renderImage?: (photo: GalleryPhoto, index: number) => ReactNode;
};

const DEFAULT_DRIFT: ColumnDrift[] = [
  { from: 30, to: -40 },
  { from: 90, to: -110 },
  { from: 10, to: -25 },
];

// Scroll-driven, compositor-only, no JS. Browsers without view timelines and
// anyone who asked for reduced motion see the same grid, standing still.
const STYLES = `
@keyframes dxbh-ui-drift {
  from { transform: translateY(calc(var(--drift-from, 0px) * var(--motion-distance, 1))); }
  to { transform: translateY(calc(var(--drift-to, 0px) * var(--motion-distance, 1))); }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    :root:not([data-reduce-motion]) [data-drift] {
      animation-name: dxbh-ui-drift;
      animation-duration: auto;
      animation-fill-mode: both;
      animation-timing-function: linear;
      animation-timeline: view();
      will-change: transform;
    }
  }
}
`;

const defaultImage = (photo: GalleryPhoto) => (
  // eslint-disable-next-line @next/next/no-img-element -- registry code stays framework-free; pass renderImage for next/image.
  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="size-full object-cover" />
);

/** Splits photos into `count` columns, dealing left to right. */
export function dealColumns<T>(items: T[], count: number): { item: T; index: number }[][] {
  const n = Math.max(1, Math.floor(count));
  const cols: { item: T; index: number }[][] = Array.from({ length: n }, () => []);
  items.forEach((item, index) => cols[index % n].push({ item, index }));
  return cols;
}

/**
 * Photo columns that drift at different speeds as the section scrolls past.
 * Pure CSS scroll-driven animation; static under reduced motion.
 */
export function ParallaxGallery({
  photos,
  columns = 3,
  drift = DEFAULT_DRIFT,
  renderImage = defaultImage,
  className,
  style,
  ...props
}: ParallaxGalleryProps) {
  const cols = dealColumns(photos, columns);

  return (
    <div
      // Drift moves columns past the section edges; clip it without making a
      // scroll container.
      className={cn("grid items-start gap-3 overflow-clip py-12 sm:gap-6 sm:py-16", className)}
      style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))`, ...style } as CSSProperties}
      {...props}
    >
      <style href="dxbh-ui-parallax-gallery" precedence="default">
        {STYLES}
      </style>
      {cols.map((column, c) => {
        const d = drift.length ? drift[c % drift.length] : { from: 0, to: 0 };
        return (
          <ul
            key={c}
            data-drift=""
            className={cn("grid list-none gap-3 sm:gap-6", c % 2 === 1 && "mt-8 sm:mt-14")}
            style={{ "--drift-from": `${d.from}px`, "--drift-to": `${d.to}px` } as CSSProperties}
          >
            {column.map(({ item, index }) => (
              <li key={`${item.src}-${index}`}>
                <figure className="overflow-hidden rounded-2xl border bg-card p-1.5 shadow-sm">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(var(--radius-2xl,1rem)-0.375rem)] bg-muted">
                    {renderImage(item, index)}
                  </div>
                  {item.caption ? (
                    <figcaption className="truncate px-1.5 pt-2 pb-1 text-sm text-muted-foreground">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}
