// Open Graph primitives. Inline styles only, so the same tree renders in an
// ImageResponse (Satori) and in the DOM. Satori rules followed throughout:
// every element with more than one child is display:flex, no CSS variables,
// no classes, no filters or blur.

import type { CSSProperties, ReactNode } from "react";
import { fitHeadline, OG_COLOR, OG_FONT, OG_SIZE, OG_SPACE, OG_TYPE } from "./og-tokens";

type Base = { style?: CSSProperties };

export type OgCanvasProps = Base & {
  children?: ReactNode;
  /** Canvas size. Defaults to 1200×630. */
  width?: number;
  height?: number;
  /** Draws the faint drafting grid behind the sheet. */
  grid?: boolean;
};

/** The sheet: Prussian-blue ground, drafting grid, square double keyline, and a padded column for content. */
export function OgCanvas({ children, width = OG_SIZE.width, height = OG_SIZE.height, grid = true, style }: OgCanvasProps) {
  const { frame, keylineGap, inset } = OG_SPACE;
  const inner = frame + 2 + keylineGap;
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: OG_COLOR.sheet,
        ...(grid
          ? {
              backgroundImage: `linear-gradient(to right, ${OG_COLOR.grid} 1px, transparent 1px), linear-gradient(to bottom, ${OG_COLOR.grid} 1px, transparent 1px)`,
              backgroundSize: `${OG_SPACE.grid}px ${OG_SPACE.grid}px`,
            }
          : null),
        color: OG_COLOR.ink,
        fontFamily: OG_FONT.sans,
        ...style,
      }}
    >
      <div style={{ position: "absolute", top: frame, right: frame, bottom: frame, left: frame, border: `2px solid ${OG_COLOR.ink}` }} />
      <div style={{ position: "absolute", top: inner, right: inner, bottom: inner, left: inner, border: `1px solid ${OG_COLOR.rule}` }} />
      <div
        style={{
          position: "absolute",
          top: frame + inset,
          right: frame + inset,
          bottom: frame + inset,
          left: frame + inset,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export type OgBrandProps = Base & {
  /** Wordmark text. */
  name?: string;
  /** Hides the square mark beside the wordmark. */
  hideMark?: boolean;
};

/** The wordmark: a square keyline mark and the name, tightly tracked. */
export function OgBrand({ name = "dxbh-ui", hideMark = false, style }: OgBrandProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, ...style }}>
      {hideMark ? null : (
        <div
          style={{
            width: 26,
            height: 26,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `2px solid ${OG_COLOR.ink}`,
          }}
        >
          <div style={{ width: 10, height: 10, backgroundColor: OG_COLOR.ink }} />
        </div>
      )}
      <div style={{ display: "flex", ...OG_TYPE.brand }}>{name}</div>
    </div>
  );
}

export type OgHeadlineProps = Base & {
  children: ReactNode;
  /** Steps the size down for long string titles so they stay on about three lines. */
  fit?: boolean;
};

/** Display headline: large, semibold, tracked tight. */
export function OgHeadline({ children, fit = true, style }: OgHeadlineProps) {
  const size = fit && typeof children === "string" ? fitHeadline(children) : null;
  return (
    <div
      style={{
        display: "flex",
        maxWidth: 960,
        color: OG_COLOR.ink,
        ...OG_TYPE.headline,
        ...size,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export type OgLeadProps = Base & { children: ReactNode };

/** Supporting line under the headline, in the muted ink. */
export function OgLead({ children, style }: OgLeadProps) {
  return (
    <div style={{ display: "flex", maxWidth: 880, color: OG_COLOR.muted, ...OG_TYPE.lead, ...style }}>{children}</div>
  );
}

export type OgRuleProps = Base & {
  /** A 1px hairline, or the square double keyline (2px, gap, 1px). */
  variant?: "hairline" | "double";
  /** Rule length. Defaults to the full width of its container. */
  width?: number | string;
};

/** Horizontal rule in line ink. */
export function OgRule({ variant = "hairline", width = "100%", style }: OgRuleProps) {
  if (variant === "double") {
    return (
      <div style={{ display: "flex", flexDirection: "column", width, gap: OG_SPACE.keylineGap, ...style }}>
        <div style={{ display: "flex", height: 2, backgroundColor: OG_COLOR.ink }} />
        <div style={{ display: "flex", height: 1, backgroundColor: OG_COLOR.rule }} />
      </div>
    );
  }
  return <div style={{ display: "flex", width, height: 1, backgroundColor: OG_COLOR.rule, ...style }} />;
}

export type OgDimensionProps = Base & {
  /** Mono caption centred under the dimension line. */
  label: ReactNode;
  width?: number | string;
};

/** A drafting dimension line: end ticks, a hairline between them, and a mono caption. */
export function OgDimension({ label, width = "100%", style }: OgDimensionProps) {
  const tick: CSSProperties = { display: "flex", width: 1, height: 14, backgroundColor: OG_COLOR.faint };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width, ...style }}>
      <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
        <div style={tick} />
        <div style={{ display: "flex", flexGrow: 1, height: 1, backgroundColor: OG_COLOR.faint }} />
        <div style={tick} />
      </div>
      <div style={{ display: "flex", color: OG_COLOR.faint, fontFamily: OG_FONT.mono, ...OG_TYPE.meta, fontSize: 18 }}>
        {label}
      </div>
    </div>
  );
}

export type OgStatusProps = Base & {
  /** The status code, as a number or a string such as "404". */
  code: number | string;
  /** Mono caption on the dimension line under the code. Pass null to hide the line. */
  label?: ReactNode;
};

/** A large mono status code with a dimension line under it. */
export function OgStatus({ code, label = "status", style }: OgStatusProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18, ...style }}>
      <div style={{ display: "flex", fontFamily: OG_FONT.mono, color: OG_COLOR.ink, ...OG_TYPE.status }}>{String(code)}</div>
      {label === null ? null : <OgDimension label={label} />}
    </div>
  );
}

export type OgFooterProps = Base & {
  /** Site address, shown without the protocol. */
  url: string;
  /** Right-aligned mono note: a section, a date, a measurement. */
  meta?: ReactNode;
};

/** Bottom row: a hairline, then the site address and an optional note, both mono. */
export function OgFooter({ url, meta, style }: OgFooterProps) {
  const text: CSSProperties = { display: "flex", fontFamily: OG_FONT.mono, ...OG_TYPE.meta };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, ...style }}>
      <OgRule />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ ...text, color: OG_COLOR.muted }}>{url.replace(/^https?:\/\//, "")}</div>
        {meta == null ? null : <div style={{ ...text, color: OG_COLOR.faint }}>{meta}</div>}
      </div>
    </div>
  );
}
