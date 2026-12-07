import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  ShieldCheck,
  Sun,
  Scale,
} from "lucide-react";
import { SubmitButton } from "@/components/forms/submit-button";
import { FeatureGuide, GetStarted } from "@/components/marketing/feature-guide";
import {
  GITHUB_URL,
  SiteFooter,
  SiteHeader,
} from "@/components/marketing/site-header";
import { demoEnabled } from "@/lib/demo/provision";
import { startDemo } from "@/app/demo/actions";
import evals from "@/docs/evals/latest.json";
import { cn } from "@/lib/utils";

const BRANDS = [
  "Dior",
  "Chanel",
  "Creed",
  "Le Labo",
  "Tom Ford",
  "Lattafa",
  "Guerlain",
  "Hermès",
  "Byredo",
  "Armaf",
  "Parfums de Marly",
  "Diptyque",
  "Xerjoff",
  "Amouage",
];

const STORIES = [
  {
    icon: Sun,
    tab: "Today",
    title: "Stop standing at the shelf, undecided.",
    body: "Tell Sillage the occasion and it picks from the bottles you already own, with your local weather in mind and the reasons spelled out.",
    points: [
      "A pick in two taps",
      "Why it fits, factor by factor",
      "It learns from what you actually wear",
    ],
    image: "/landing/today.webp",
    alt: "The Today screen: Wood Sage & Sea Salt picked for a daily, daytime occasion, with the reasons it fits",
  },
  {
    icon: Compass,
    tab: "Discover",
    title: "Your next bottle, not another repeat.",
    body: "Choose more of what you love, a new direction, or the gaps your shelf is missing. Every suggestion says why it suits you and what's uncertain.",
    points: [
      "Ranked against your shelf and budget",
      "Budget alternatives, clearly labelled",
      "Prices compared for the exact bottle",
    ],
    image: "/landing/discover.webp",
    alt: "The Discover screen: ranked suggestions, each with an estimated fit and the reasons behind it",
  },
  {
    icon: Scale,
    tab: "Collection score",
    title: "See what a bottle would change, before you buy it.",
    body: "Your score shows how well your shelf covers seasons, occasions and styles. Preview any fragrance to see whether it fills a gap or just overlaps.",
    points: [
      "Coverage by season and time of day",
      "Overlaps flagged before you buy",
      "Strengths and gaps in plain words",
    ],
    image: "/landing/score.webp",
    alt: "The Collection score screen: a score of 82 with season, occasion and diversity breakdowns",
  },
] as const;

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const showDemo = demoEnabled();

  return (
    <div className="min-h-dvh overflow-x-clip">
      <SiteHeader />
      <main>
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_88%),transparent)]"
          />
          <div className="mx-auto max-w-6xl px-4 pt-14 text-center sm:px-6 sm:pt-20 lg:pt-24">
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-[var(--shadow-card)]">
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              Free · {evals.catalog.fragrances.toLocaleString("en-US")}{" "}
              fragrances · try it without signing up
            </p>
            <h1 className="mx-auto mt-6 max-w-4xl text-[2.9rem] leading-[1] sm:text-[4.25rem] lg:text-[5.25rem]">
              Know your shelf.
              <span className="block text-primary">Find your next bottle.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Sillage learns your taste from the fragrances you own, picks what
              to wear today, and finds what to try next, with every suggestion
              explained.
            </p>
            {params.demo === "busy" && (
              <p
                role="alert"
                className="mx-auto mt-6 max-w-md rounded-xl border border-warning/40 bg-warning/5 px-4 py-2.5 text-sm"
              >
                The demo is busy right now. Try again in a minute, or create a
                free account.
              </p>
            )}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              {showDemo && (
                <form action={startDemo}>
                  <SubmitButton
                    size="lg"
                    className="h-12 px-6 text-base"
                    pendingLabel="Stocking your sample shelf…"
                  >
                    Open a sample shelf <ArrowRight aria-hidden="true" />
                  </SubmitButton>
                </form>
              )}
              <Link
                href="/register"
                className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-base font-medium shadow-[var(--shadow-card)] hover:bg-muted"
              >
                Create a free account
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              The sample shelf has six bottles, is ready in seconds and deletes
              itself after 24 hours.
            </p>
          </div>

          <div className="relative mx-auto mt-14 max-w-6xl px-4 sm:mt-16 sm:px-6">
            <div className="mx-auto w-[min(78vw,300px)] overflow-hidden rounded-[2.4rem] border-[8px] border-ink bg-ink shadow-[var(--shadow-raised)] sm:hidden">
              <Image
                src="/landing/phone-shelf.webp"
                alt="The Sillage shelf on a phone"
                width={780}
                height={1688}
                sizes="300px"
                priority
                className="rounded-[1.9rem]"
              />
            </div>
            <Frame
              className="hidden sm:block"
              src="/landing/shelf.webp"
              alt="The Sillage shelf: six bottles, a collection score of 82, and a link to today's pick"
              priority
            />
            <div className="absolute -bottom-10 right-0 hidden w-[200px] overflow-hidden rounded-[2.2rem] border-[7px] border-ink bg-ink shadow-[var(--shadow-raised)] md:block lg:-right-6 lg:w-[230px]">
              <Image
                src="/landing/phone-today.webp"
                alt="Today's pick on a phone"
                width={780}
                height={1688}
                sizes="230px"
                className="rounded-[1.7rem]"
              />
            </div>
          </div>
        </section>

        {/* ── Brands ───────────────────────────────────────────── */}
        <section
          aria-label="Catalog coverage"
          className="mx-auto mt-20 max-w-5xl px-4 text-center sm:mt-28 sm:px-6"
        >
          <p className="text-sm text-muted-foreground">
            Search covers the bottles you actually own, from designer to niche
            to dupes
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-7 gap-y-3">
            {BRANDS.map((b) => (
              <li
                key={b}
                className="font-heading text-xl text-foreground/55 sm:text-2xl"
              >
                {b}
              </li>
            ))}
          </ul>
        </section>

        {/* ── Feature stories ──────────────────────────────────── */}
        <section
          aria-labelledby="stories-h"
          className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-32"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium text-primary">What it does</p>
            <h2
              id="stories-h"
              className="mt-3 text-[2.25rem] leading-tight sm:text-[3rem]"
            >
              Everything starts from what you own.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Add your bottles once. Every screen after that is about you, not a
              generic bestseller list.
            </p>
          </div>
          <div className="mt-16 grid gap-20 sm:gap-28">
            {STORIES.map((s, i) => (
              <Story key={s.tab} {...s} flip={i % 2 === 1} />
            ))}
          </div>
        </section>

        {/* ── All six tabs ─────────────────────────────────────── */}
        <FeatureGuide />

        {/* ── Getting started ──────────────────────────────────── */}
        <GetStarted />

        {/* ── Trust ────────────────────────────────────────────── */}
        <section
          aria-labelledby="trust-h"
          className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28"
        >
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <p className="text-sm font-medium text-primary">
                Honest by design
              </p>
              <h2
                id="trust-h"
                className="mt-3 text-[2.25rem] leading-tight sm:text-[2.75rem]"
              >
                Suggestions you can check.
              </h2>
              <ul className="mt-6 grid gap-4 text-[15px]">
                {[
                  [
                    "Every pick explains itself",
                    "Why it fits, what's uncertain, and how it was ranked.",
                  ],
                  [
                    "Only real bottles and prices",
                    "The AI advisor can't mention a fragrance or a price that Sillage didn't find.",
                  ],
                  [
                    "No affiliate links",
                    "Price checks compare stores for the exact bottle, and nobody pays to be listed.",
                  ],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="font-medium">{t}</span>
                      <span className="block text-muted-foreground">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href="/evals"
                className="mt-7 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                See how it&apos;s tested{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <Stat
                value={evals.catalog.fragrances.toLocaleString("en-US")}
                label="fragrances you can search"
              />
              <Stat
                value={`${Math.round(evals.offers.precision * 100)}%`}
                label="accuracy matching the exact bottle in price checks"
              />
              <Stat
                value={`${evals.recommendations.passed}/${evals.recommendations.total}`}
                label="shopper test cases passing in full"
              />
              <Stat
                value={String(evals.grounding.fabricated)}
                label="made-up products or prices shown to users in testing"
                icon
              />
            </dl>
          </div>
        </section>

        {/* ── Close ────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-ink-foreground sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_70%),transparent)]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-[2.25rem] leading-tight sm:text-[3.25rem]">
                See your shelf the way Sillage does.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-ink-foreground/70">
                Two minutes with a sample shelf shows you every tab. No email,
                nothing to install.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {showDemo && (
                  <form action={startDemo}>
                    <SubmitButton
                      size="lg"
                      className="h-12 bg-card px-6 text-base text-foreground hover:bg-card/90"
                      pendingLabel="Stocking your sample shelf…"
                    >
                      Open the sample shelf <ArrowRight aria-hidden="true" />
                    </SubmitButton>
                  </form>
                )}
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center rounded-full border border-white/20 px-6 text-base font-medium hover:bg-white/10"
                >
                  Create a free account
                </Link>
              </div>
              <p className="mt-10 text-sm text-ink-foreground/60">
                Want to know more about the project?{" "}
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-ink-foreground underline decoration-white/30 underline-offset-4 hover:decoration-white"
                >
                  See how it was built on GitHub{" "}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/** A product screenshot in a light browser frame. */
function Frame({
  src,
  alt,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-raised)] sm:rounded-3xl",
        className,
      )}
    >
      <div
        className="flex items-center gap-1.5 border-b bg-sidebar px-4 py-2.5"
        aria-hidden="true"
      >
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="mx-auto hidden rounded-md bg-card px-16 py-0.5 text-[11px] text-muted-foreground sm:block">
          sillage-rosy.vercel.app
        </span>
      </div>
      <Image
        src={src}
        alt={alt}
        width={2400}
        height={1500}
        sizes="(min-width: 1152px) 1104px, 100vw"
        priority={priority}
        className="block h-auto w-full"
      />
    </div>
  );
}

function Story({
  icon: Icon,
  tab,
  title,
  body,
  points,
  image,
  alt,
  flip,
}: (typeof STORIES)[number] & { flip: boolean }) {
  return (
    <article
      className={cn(
        "grid items-center gap-8 lg:gap-14",
        flip ? "lg:grid-cols-[1.45fr_1fr]" : "lg:grid-cols-[1fr_1.45fr]",
      )}
    >
      <div className={cn("max-w-lg", flip && "lg:order-2")}>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
          <Icon className="size-3.5" aria-hidden="true" /> {tab}
        </p>
        <h3 className="mt-4 font-heading text-[2rem] leading-tight sm:text-[2.4rem]">
          {title}
        </h3>
        <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
          {body}
        </p>
        <ul className="mt-6 grid gap-2.5">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-2.5 text-[15px]">
              <Check
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div
        className={cn(
          "overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-raised)]",
          flip && "lg:order-1",
        )}
      >
        <Image
          src={image}
          alt={alt}
          width={2000}
          height={1552}
          sizes="(min-width: 1024px) 640px, 100vw"
          className="block h-auto w-full"
        />
      </div>
    </article>
  );
}

function Stat({
  value,
  label,
  icon = false,
}: {
  value: string;
  label: string;
  icon?: boolean;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
      <dt className="sr-only">{label}</dt>
      <dd className="flex items-center gap-2 font-heading text-[2.5rem] leading-none tabular-nums sm:text-5xl">
        {value}
        {icon && (
          <ShieldCheck className="size-6 text-success" aria-hidden="true" />
        )}
      </dd>
      <dd className="mt-3 text-sm leading-snug text-muted-foreground">
        {label}
      </dd>
    </div>
  );
}
