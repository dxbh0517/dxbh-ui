// Recipe layouts composed from the primitives. Each returns a full 1200×630
// tree; hand it to ImageResponse in your app's opengraph-image route.

import type { ReactNode } from "react";
import { OgBrand, OgCanvas, OgFooter, OgHeadline, OgLead, OgRule, OgStatus } from "./og-primitives";
import { OG_COLOR, OG_FONT, OG_SIZE, OG_SPACE, OG_TYPE } from "./og-tokens";

/** Footer address used when a recipe gets no `url`. */
export const OG_DEFAULT_URL = "github.com/dxbh0517/dxbh-ui";

type Shared = {
  /** Wordmark text. Defaults to "dxbh-ui". */
  brand?: string;
  /** Site address in the footer. */
  url?: string;
  /** Right-hand footer note. */
  meta?: ReactNode;
};

export type OgHomeCardProps = Shared & {
  title: string;
  description?: string;
};

/** The site card: wordmark over a double keyline, the largest headline, one line of lead. */
export function OgHomeCard({ title, description, brand, url = OG_DEFAULT_URL, meta = `${OG_SIZE.width} × ${OG_SIZE.height}` }: OgHomeCardProps) {
  return (
    <OgCanvas>
      <div style={{ display: "flex", flexDirection: "column", gap: OG_SPACE.stack }}>
        <OgBrand name={brand} />
        <OgRule variant="double" width={168} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: OG_SPACE.stack }}>
        <OgHeadline>{title}</OgHeadline>
        {description ? <OgLead>{description}</OgLead> : null}
      </div>
      <OgFooter url={url} meta={meta} />
    </OgCanvas>
  );
}

export type OgDocCardProps = Shared & {
  title: string;
  description?: string;
  /** Mono path beside the wordmark, such as "docs / page-states". */
  section?: string;
};

/** A docs page card: wordmark and section path, the page title, its description. */
export function OgDocCard({ title, description, brand, section = "docs", url = OG_DEFAULT_URL, meta }: OgDocCardProps) {
  return (
    <OgCanvas>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgBrand name={brand} />
        <div style={{ display: "flex", fontFamily: OG_FONT.mono, color: OG_COLOR.faint, ...OG_TYPE.meta }}>{section}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: OG_SPACE.stack }}>
        <OgHeadline>{title}</OgHeadline>
        {description ? <OgLead>{description}</OgLead> : null}
      </div>
      <OgFooter url={url} meta={meta} />
    </OgCanvas>
  );
}

export type OgErrorCardProps = Shared & {
  status: number | string;
  title: string;
  description?: string;
};

/** An error page card: the status code set large in mono, the title and description beside it. */
export function OgErrorCard({ status, title, description, brand, url = OG_DEFAULT_URL, meta = "error" }: OgErrorCardProps) {
  return (
    <OgCanvas>
      <OgBrand name={brand} />
      <div style={{ display: "flex", alignItems: "flex-end", gap: 56 }}>
        <OgStatus code={status} label={`http ${status}`} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flexShrink: 1, paddingBottom: 46 }}>
          <OgHeadline fit={false} style={{ fontSize: 52, letterSpacing: -1.6, lineHeight: 1.08, maxWidth: 520 }}>
            {title}
          </OgHeadline>
          {description ? <OgLead style={{ fontSize: 26, maxWidth: 520 }}>{description}</OgLead> : null}
        </div>
      </div>
      <OgFooter url={url} meta={meta} />
    </OgCanvas>
  );
}
