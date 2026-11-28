"use client";

import { Disclosure, DisclosureGroup } from "@/registry/dxbh-ui/ui/disclosure/disclosure";

const faqs = [
  {
    q: "Can I change my plan later?",
    a: "Yes. Upgrades apply immediately and downgrades take effect at the end of the current billing period.",
  },
  {
    q: "Is there a free trial?",
    a: (
      <>
        Every plan starts with a 14-day trial. No card is needed until you decide to keep it, and you can{" "}
        <a href="#" className="font-medium text-foreground underline underline-offset-4">
          export your data
        </a>{" "}
        at any time.
      </>
    ),
  },
  {
    q: "Which payment methods do you accept?",
    a: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Major credit and debit cards</li>
        <li>Bank transfer for annual plans</li>
        <li>Invoices for teams of ten or more</li>
      </ul>
    ),
  },
  {
    q: "How do I cancel?",
    a: "Open Settings, then Billing, and choose Cancel plan. You keep access until the period ends.",
  },
];

export default function DisclosureDemo() {
  return (
    <div className="w-full max-w-md">
      <DisclosureGroup className="border-t border-border">
        {faqs.map((item, i) => (
          <Disclosure key={item.q} summary={item.q} defaultOpen={i === 0}>
            {item.a}
          </Disclosure>
        ))}
      </DisclosureGroup>
    </div>
  );
}
