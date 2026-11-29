"use client";

import Link from "next/link";
import { useState } from "react";
import { Command } from "@/components/docs/command";
import { Logo } from "@/components/docs/logo";
import { RegistryField } from "@/components/docs/registry-field";
import { installCommand } from "@/lib/site";

type Item = { slug: string; title: string };

/** Home hero: the claim and its actions beside the live registry field. */
export function HomeHero({ items, initial }: { items: Item[]; initial: string }) {
  const [selected, setSelected] = useState(initial);

  return (
    <section aria-labelledby="home-hero-title" className="home-hero border-b border-[var(--hm-rule)]">
      <div className="site-container grid gap-[var(--space-xl)] py-[var(--space-xl)] sm:py-[var(--space-2xl)] lg:min-h-[calc(100svh-6.3125rem)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-[var(--space-2xl)] lg:py-[var(--space-xl)] xl:gap-[var(--space-3xl)]">
        <div className="flex min-w-0 flex-col gap-[var(--space-lg)]">
          <p className="hero-brand flex items-center gap-3 pb-[var(--space-xs)] sm:gap-4">
            <Logo className="size-10 sm:size-12 lg:size-14" />
            <span>dxbh-ui</span>
          </p>
          <h1 id="home-hero-title" className="hm-display font-heading">
            Components you install, then own.
          </h1>
          <p className="hm-lead">Polished React components, installed as source through the shadcn CLI.</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/docs"
              className="key key-primary inline-flex h-11 items-center justify-center px-5 font-heading text-[0.9375rem] font-medium"
            >
              Get started
            </Link>
            <Link
              href="#components"
              className="key inline-flex h-11 items-center justify-center px-5 font-heading text-[0.9375rem] font-medium"
            >
              Browse components
            </Link>
          </div>
          <div className="pt-[var(--space-md)]">
            <Command value={installCommand(selected)} />
          </div>
        </div>

        <RegistryField items={items} selected={selected} onSelect={setSelected} />
      </div>
    </section>
  );
}
