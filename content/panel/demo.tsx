"use client";

import { Panel, PanelHeading, PanelSection } from "@/registry/dxbh-ui/ui/panel/panel";

export default function PanelDemo() {
  return (
    <Panel className="w-full max-w-md">
      <PanelSection>
        <PanelHeading title="Weekly report" meta="Nov 21 – 27" />
        <p className="mt-2 text-sm text-muted-foreground">Sections split on hairlines instead of nesting more cards.</p>
      </PanelSection>
      <PanelSection>
        <PanelHeading title="Highlights" meta="3 items" as="h4" />
        <ul className="mt-2 grid gap-1 text-sm text-foreground/80">
          <li>Checkout latency down to 210 ms</li>
          <li>New onboarding flow shipped</li>
          <li>Two incidents, both resolved</li>
        </ul>
      </PanelSection>
    </Panel>
  );
}
