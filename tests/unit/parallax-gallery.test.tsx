import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { dealColumns, ParallaxGallery } from "@/registry/dxbh-ui/ui/parallax-gallery/parallax-gallery";

const photos = Array.from({ length: 7 }, (_, i) => ({ src: `/p${i}.jpg`, alt: `Photo ${i}` }));

describe("dealColumns", () => {
  it("deals round-robin and keeps original indexes", () => {
    const cols = dealColumns(["a", "b", "c", "d", "e"], 2);
    expect(cols.map((c) => c.map((x) => x.item))).toEqual([["a", "c", "e"], ["b", "d"]]);
    expect(cols[1][1].index).toBe(3);
  });

  it("never makes fewer than one column", () => {
    expect(dealColumns([1, 2], 0)).toHaveLength(1);
  });
});

describe("ParallaxGallery", () => {
  it("renders every photo in the requested number of columns", () => {
    const { container } = render(<ParallaxGallery photos={photos} columns={3} />);
    expect(screen.getAllByRole("img")).toHaveLength(7);
    expect(container.querySelectorAll("[data-drift]")).toHaveLength(3);
  });

  it("sets per-column drift, repeating the list", () => {
    const { container } = render(
      <ParallaxGallery photos={photos} columns={3} drift={[{ from: 10, to: -10 }, { from: 50, to: -60 }]} />,
    );
    const cols = container.querySelectorAll<HTMLElement>("[data-drift]");
    expect(cols[1].style.getPropertyValue("--drift-from")).toBe("50px");
    expect(cols[2].style.getPropertyValue("--drift-to")).toBe("-10px");
  });

  it("renders captions and custom images", () => {
    render(
      <ParallaxGallery
        photos={[{ src: "/x.jpg", alt: "X", caption: "Caption X" }]}
        renderImage={(p) => <span data-testid="img">{p.alt}</span>}
      />,
    );
    expect(screen.getByText("Caption X")).toBeInTheDocument();
    expect(screen.getByTestId("img")).toHaveTextContent("X");
  });
});
