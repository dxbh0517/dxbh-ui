import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PhotoRail } from "@/registry/dxbh-ui/ui/photo-rail/photo-rail";

const photos = Array.from({ length: 5 }, (_, i) => ({ src: `/p${i}.jpg`, alt: `Photo ${i}` }));

describe("PhotoRail", () => {
  it("renders every photo with its alt text as a list", () => {
    render(<PhotoRail photos={photos} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByAltText("Photo 3")).toHaveAttribute("src", "/p3.jpg");
  });

  it("stacks the centre card on top and makes it largest", () => {
    render(<PhotoRail photos={photos} />);
    const cards = screen.getAllByRole("listitem");
    const z = cards.map((c) => Number(c.style.getPropertyValue("--rail-z")));
    const size = cards.map((c) => Number(c.style.getPropertyValue("--rail-size")));
    expect(Math.max(...z)).toBe(z[2]);
    expect(Math.max(...size)).toBe(size[2]);
    expect(size[0]).toBe(size[4]);
  });

  it("uses renderImage instead of <img>", () => {
    render(<PhotoRail photos={photos} renderImage={(p, i) => <span data-testid="custom">{`${p.alt}-${i}`}</span>} />);
    expect(screen.queryAllByRole("img")).toHaveLength(0);
    expect(screen.getAllByTestId("custom")[1]).toHaveTextContent("Photo 1-1");
  });

  it("drops the entrance hook when entrance is off", () => {
    const { container } = render(<PhotoRail photos={photos} entrance={false} />);
    expect(container.querySelector("[data-rail-enter]")).toBeNull();
  });

  it("renders overlays", () => {
    render(
      <PhotoRail photos={photos}>
        <span>badge</span>
      </PhotoRail>,
    );
    expect(screen.getByText("badge")).toBeInTheDocument();
  });
});
