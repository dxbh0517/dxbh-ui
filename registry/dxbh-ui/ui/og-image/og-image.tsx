// Entry point for @dxbh-ui/og-image. Import primitives and recipes from here, and
// pass the tree to your framework's image renderer, for example in a Next.js
// opengraph-image route:
//
//   return new ImageResponse(renderOgTree("doc", { title, description }), OG_SIZE);

import type { ReactElement } from "react";
import { OgDocCard, OgErrorCard, OgHomeCard, type OgDocCardProps, type OgErrorCardProps, type OgHomeCardProps } from "./og-recipes";

export * from "./og-tokens";
export * from "./og-primitives";
export * from "./og-recipes";

export type OgVariantProps = {
  home: OgHomeCardProps;
  doc: OgDocCardProps;
  error: OgErrorCardProps;
};

export type OgVariant = keyof OgVariantProps;

/** Builds the tree for one recipe by name. */
export function renderOgTree<V extends OgVariant>(variant: V, props: OgVariantProps[V]): ReactElement {
  switch (variant) {
    case "home":
      return <OgHomeCard {...(props as OgHomeCardProps)} />;
    case "doc":
      return <OgDocCard {...(props as OgDocCardProps)} />;
    case "error":
      return <OgErrorCard {...(props as OgErrorCardProps)} />;
    default:
      throw new Error(`Unknown OG variant "${String(variant)}"`);
  }
}
