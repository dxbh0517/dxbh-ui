import { cn } from "@/registry/dxbh-ui/lib/utils";

/** Cobalt tile: the panel cut top-left, a deep cut bottom-right that leaves a notch (32 grid). */
export const LOGO_TILE_PATH = "M7 0H29a3 3 0 0 1 3 3V17L17 32H3a3 3 0 0 1-3-3V7Z";
/** Geometric capital "D"; its right corners and counter repeat the tile's cut. Use fill-rule evenodd. */
export const LOGO_D_PATH = "M6.5 5.5H15.5L21 11V18L15.5 23.5H6.5ZM10 9V20H14L17.5 16.5V12.5L14 9Z";
/** Small "UI" add-on, outside the tile in the bottom-right notch, in the tile colour. */
export const LOGO_UI_PATH = "M25.5 26H26.75V29.75H28V26H29.25V31H25.5ZM30.25 26H31.5V31H30.25Z";

/** The dxbh-ui mark. Favicon: app/icon.svg; standalone file: public/logo.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
    >
      <path d={LOGO_TILE_PATH} className="fill-[var(--color-signal)]" />
      <path d={LOGO_D_PATH} fillRule="evenodd" className="fill-[var(--color-accent-ink)]" />
      <path d={LOGO_UI_PATH} className="fill-[var(--color-signal)]" />
    </svg>
  );
}
