import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  fitHeadline,
  OG_COLOR,
  OG_SIZE,
  OgDocCard,
  OgErrorCard,
  OgHomeCard,
  OgStatus,
  renderOgTree,
} from "@/registry/dxbh-ui/ui/og-image/og-image";

describe("og-image", () => {
  it("renders the home card at 1200×630 on the blueprint sheet", () => {
    const { container } = render(<OgHomeCard title="Components, finished." description="Polish already done." />);
    expect(screen.getByText("Components, finished.")).toBeInTheDocument();
    expect(screen.getByText("Polish already done.")).toBeInTheDocument();
    expect(screen.getByText("dxbh-ui")).toBeInTheDocument();
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe(`${OG_SIZE.width}px`);
    expect(root.style.height).toBe(`${OG_SIZE.height}px`);
    expect(root.style.backgroundColor).toBe("rgb(13, 57, 112)");
    expect(OG_COLOR.sheet).toBe("#0d3970");
  });

  it("renders a doc card with its section, brand and footer url", () => {
    render(
      <OgDocCard title="Page States" description="One shell." section="docs / page-states" brand="acme" url="https://acme.dev" meta="tier 1" />,
    );
    expect(screen.getByText("Page States")).toBeInTheDocument();
    expect(screen.getByText("One shell.")).toBeInTheDocument();
    expect(screen.getByText("docs / page-states")).toBeInTheDocument();
    expect(screen.getByText("acme")).toBeInTheDocument();
    expect(screen.getByText("acme.dev")).toBeInTheDocument();
    expect(screen.getByText("tier 1")).toBeInTheDocument();
  });

  it.each([404, 500])("renders the %i error card", (status) => {
    render(<OgErrorCard status={status} title="Off the sheet" description="Start again." />);
    expect(screen.getByText(String(status))).toBeInTheDocument();
    expect(screen.getByText(`http ${status}`)).toBeInTheDocument();
    expect(screen.getByText("Off the sheet")).toBeInTheDocument();
    expect(screen.getByText("Start again.")).toBeInTheDocument();
  });

  it("hides the status dimension line when label is null", () => {
    render(<OgStatus code="418" label={null} />);
    expect(screen.getByText("418")).toBeInTheDocument();
    expect(screen.queryByText("status")).not.toBeInTheDocument();
  });

  it("builds recipes by name", () => {
    render(renderOgTree("error", { status: 500, title: "Broke" }));
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("Broke")).toBeInTheDocument();
  });

  it("steps long headlines down a size", () => {
    expect(fitHeadline("Short").fontSize).toBeGreaterThan(fitHeadline("x".repeat(90)).fontSize);
  });
});
