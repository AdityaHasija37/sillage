import type { LucideIcon } from "lucide-react";
import { NAV } from "@/components/app/nav-items";

/**
 * Landing-page guide to the app, one card per tab. Labels and icons come from the app's own
 * navigation, so what a visitor reads here is exactly what they'll see after signing in.
 */
const COPY: Record<
  (typeof NAV)[number]["label"],
  { title: string; body: string; when: string }
> = {
  Shelf: {
    title: "See your collection at a glance",
    body: "Add the bottles you own and rate the ones you love. Your Collection Score shows how varied your shelf is, which seasons and times of day it covers, and where the gaps are.",
    when: "you want to know what your collection says about your taste.",
  },
  Today: {
    title: "Know what to wear this morning",
    body: "Pick the occasion. Sillage checks your local weather and suggests a bottle from your own shelf, with the reason it fits.",
    when: "you're standing at the shelf, undecided.",
  },
  Discover: {
    title: "Find your next bottle",
    body: "Choose Similar, Different or Fill gaps. Every pick says why it suits your taste and what's uncertain, and you can see how it would change your score before buying.",
    when: "you're ready for something new, but not another repeat.",
  },
  "Scent Lab": {
    title: "Layer what you already own",
    body: "Choose two bottles from your shelf and see how well they're likely to pair, and why. A new combination costs nothing.",
    when: "you want something different without buying anything.",
  },
  Advisor: {
    title: "Ask in plain English",
    body: "An AI assistant that knows your shelf. Ask for “a woody winter scent under $150” and it searches, ranks and explains, citing only real bottles and prices.",
    when: "your question has a few moving parts.",
  },
  Wishlist: {
    title: "Save it, then price the exact bottle",
    body: "Search 40,000+ fragrances and save one in a click. Price checks compare stores for the exact concentration and size, and set aside testers and lookalikes.",
    when: "you know what you want and need a fair price.",
  },
};

export function FeatureGuide() {
  return (
    <section
      id="features"
      aria-labelledby="features-h"
      className="scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-primary">Inside the app</p>
          <h2
            id="features-h"
            className="mt-3 text-[2.25rem] leading-tight sm:text-[3rem]"
          >
            Six tabs, one shelf.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            What each tab is for, and when you&apos;d reach for it.
          </p>
        </div>

        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NAV.map((n) => (
            <FeatureCard
              key={n.href}
              label={n.label}
              icon={n.icon}
              {...COPY[n.label]}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function FeatureCard({
  label,
  icon: Icon,
  title,
  body,
  when,
}: {
  label: string;
  icon: LucideIcon;
  title: string;
  body: string;
  when: string;
}) {
  return (
    <li className="flex flex-col rounded-2xl border bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <h3 className="mt-5 font-sans text-lg leading-snug font-semibold">{title}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">
        {body}
      </p>
      <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Use it when </span>
        {when}
      </p>
    </li>
  );
}

const STEPS = [
  {
    title: "Add a few bottles you own",
    body: "Search by name; typos are fine. A handful is enough to start, and more makes every tab sharper.",
  },
  {
    title: "Rate the ones you love",
    body: "Love it, like it, or not for me. Ratings count for more than ownership, so a bottle you never wear won't steer your picks.",
  },
  {
    title: "Open any tab",
    body: "Start with Today for a pick right now, Discover for your next bottle, or just ask the Advisor.",
  },
];

/** Three-step start strip. An optional call to action can be passed in. */
export function GetStarted({ children }: { children?: React.ReactNode }) {
  return (
    <section
      aria-labelledby="start-h"
      className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-32"
    >
      <div className="rounded-[2rem] border bg-sidebar px-6 py-12 sm:px-12 sm:py-16">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-primary">Getting started</p>
          <h2
            id="start-h"
            className="mt-3 text-[2.25rem] leading-tight sm:text-[2.75rem]"
          >
            Up and running in three steps.
          </h2>
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-card)]"
            >
              <span
                className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-ink-foreground"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <h3 className="mt-5 font-sans text-lg font-semibold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
        {children && (
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
