import { ImageResponse } from "next/og";
import { LOGO_D_PATH, LOGO_TILE_PATH, LOGO_UI_PATH } from "@/components/docs/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS masks the icon to a rounded square, so the whole mark (tile, "D" and the "UI" in its notch) sits centred on paper.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="180" height="180"><rect width="32" height="32" fill="#f8fbfe"/><g transform="translate(3.2 3.2) scale(0.8)"><path fill="#0462d3" d="${LOGO_TILE_PATH}"/><path fill="#f8fbfe" fill-rule="evenodd" d="${LOGO_D_PATH}"/><path fill="#0462d3" d="${LOGO_UI_PATH}"/></g></svg>`;

/** Apple touch icon: the dxbh-ui mark, rasterized. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} width={180} height={180} alt="" />
    ),
    { ...size },
  );
}
