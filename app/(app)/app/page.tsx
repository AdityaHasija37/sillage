import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, FlaskConical, Heart, Plus, Scale, Sparkles, Sun } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CoverageGrid, FamilyBars } from "@/components/dashboard/charts";
import { BottleStage } from "@/components/fragrance/bottle-stage";
import { ScentSwatch } from "@/components/fragrance/scent-swatch";
import { ScoreSummary } from "@/components/intelligence/score-panel";
import { getUser } from "@/lib/auth/session";
import { listCollection } from "@/lib/collection/service";
import { buildProfile, coverageCells, describeCoverage } from "@/lib/domain/profile";
import { getCollectionScore } from "@/lib/intelligence/service";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your shelf" };

const SENTIMENT_WORD = { love: "Loved", like: "Liked", neutral: "Neutral", dislike: "Not for me" } as const;
const SHELF_PREVIEW = 10;

export default async function ShelfPage({ searchParams }: PageProps<"/app">) {
  const [user, params] = await Promise.all([getUser(), searchParams]);
  const welcome = params.welcome === "demo" && user?.isDemo;
  const supabase = await createClient();
  const [owned, score, { count: experiments }] = await Promise.all([
    listCollection(),
    getCollectionScore(user?.isDemo ?? false),
    supabase.from("layering_experiments").select("id", { count: "exact", head: true }),
  ]);
  if (owned.length === 0) return <EmptyShelf />;

  const profile = buildProfile(owned);
  const cells = coverageCells(owned);
  const signature = profile.topAccords.slice(0, 2).map((a) => a.name);
  const unrated = owned.filter((o) => !o.sentiment).length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-9">
      <PageHeader
        eyebrow="Your shelf"
        title={`${owned.length} bottle${owned.length === 1 ? "" : "s"}`}
        description={
          profile.limited
            ? owned.length < 5
              ? `Add ${5 - owned.length} more and rate what you own; Sillage learns from what you love, not just what you have.`
              : "Rate what you own so Sillage learns what you love, not just what you have."
            : signature.length
              ? `Your signature leans ${signature.join(" and ")}, weighted by the bottles you love most.`
              : undefined
        }
        actions={
          <>
            <Link href="/app/collection" className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium shadow-[var(--shadow-card)] hover:bg-muted">
              Manage
            </Link>
            <Link href="/app/add" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-ink-foreground hover:bg-[color-mix(in_oklch,var(--ink),white_14%)] lg:hidden">
              <Plus className="size-4" aria-hidden="true" /> Add
            </Link>
          </>
        }
      />

      {welcome && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-primary/20 bg-accent/60 px-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-[var(--shadow-card)]">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium">Welcome to your sample shelf</p>
            <p className="text-muted-foreground">Private to you, deletes itself in 24 hours. Rate bottles, add new ones and try every tab.</p>
          </div>
          <Link href="/app/today" className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-ink-foreground">
            Start with Today
          </Link>
        </div>
      )}

      {/* Today + score */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <Link href="/app/today" className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground transition-colors hover:bg-[color-mix(in_oklch,var(--ink),white_6%)] sm:p-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">
              <Sun className="size-3.5" aria-hidden="true" /> Today
            </span>
            <p className="mt-5 font-heading text-[1.9rem] leading-tight">What should I wear today?</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-foreground/70">Pick the occasion and Sillage chooses from your own shelf, with the weather in mind.</p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium">
            Get today&apos;s pick <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
          <ScentSwatch name={owned[0].fragrance.name} accords={owned[0].fragrance.accords} size="lg" className="pointer-events-none absolute right-7 bottom-6 hidden h-32 w-auto opacity-95 sm:block" />
        </Link>
        <ScoreSummary score={score} />
      </div>

      {/* Bottles */}
      <section aria-labelledby="bottles-h">
        <SectionHead id="bottles-h" title="Your bottles" href="/app/collection" link={owned.length > SHELF_PREVIEW ? `See all ${owned.length}` : "Manage"} />
        {unrated > 0 && (
          <p className="mb-4 rounded-xl border border-border bg-accent/50 px-4 py-2.5 text-sm text-accent-foreground">
            {unrated} bottle{unrated === 1 ? " isn't" : "s aren't"} rated yet.{" "}
            <Link href="/app/collection" className="font-medium underline underline-offset-2">
              Rate {unrated === 1 ? "it" : "them"}
            </Link>{" "}
            for better picks.
          </p>
        )}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {owned.slice(0, SHELF_PREVIEW).map((o) => (
            <li key={o.id}>
              <Link href={`/app/fragrance/${o.fragrance.id}`} className="group block rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none">
                <div className="relative">
                  <BottleStage name={o.fragrance.name} accords={o.fragrance.accords} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
                  {o.sentiment === "love" && (
                    <span className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-card/90 text-primary shadow-[var(--shadow-card)]">
                      <Heart className="size-3.5 fill-current" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="mt-2.5 truncate text-xs text-muted-foreground">{o.fragrance.brand}</p>
                <p className="truncate text-sm font-medium group-hover:underline">{o.fragrance.name}</p>
                <p className="sr-only">{o.sentiment ? SENTIMENT_WORD[o.sentiment] : "Not rated"}</p>
              </Link>
            </li>
          ))}
          {owned.length < 5 && (<li>
            <Link href="/app/add" className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-input text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground">
              <Plus className="size-5" aria-hidden="true" />
              Add a bottle
            </Link>
          </li>)}
        </ul>
      </section>

      {/* Profile */}
      <section aria-labelledby="profile-h">
        <SectionHead id="profile-h" title="Your scent profile" href="/app/score" link="Full breakdown" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 className="section-title">Scent mix</h3>
            <p className="mt-0.5 mb-5 text-sm text-muted-foreground">Bottles per fragrance family</p>
            <FamilyBars counts={profile.familyCounts} total={owned.length} />
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 className="section-title">When you can wear them</h3>
            <p className="mt-0.5 mb-4 text-sm text-muted-foreground">Bottles suited to each season and time of day</p>
            <CoverageGrid cells={cells} summary={describeCoverage(cells)} />
          </div>
        </div>
      </section>

      {/* Shortcuts */}
      <section aria-label="More to explore" className="grid gap-3 sm:grid-cols-2">
        <Shortcut href="/app/score" icon={Scale} title="Thinking about a new bottle?" body="See what it would add to your shelf, or repeat, before you buy." />
        <Shortcut
          href="/app/lab"
          icon={FlaskConical}
          title="Scent Lab"
          body={experiments ? `${experiments} layering experiment${experiments === 1 ? "" : "s"} saved. Try a new pairing.` : "Pair two of your bottles and see how they might layer."}
        />
      </section>
    </div>
  );
}

function SectionHead({ id, title, href, link }: { id: string; title: string; href: string; link: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 id={id} className="section-title !text-lg">
        {title}
      </h2>
      <Link href={href} className="inline-flex items-center gap-0.5 text-sm font-medium text-primary hover:underline">
        {link} <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function Shortcut({ href, icon: Icon, title, body }: { href: string; icon: typeof Sun; title: string; body: string }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] transition-colors hover:border-foreground/25 sm:p-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{body}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

function EmptyShelf() {
  return (
    <div className="mx-auto max-w-lg py-12 text-center sm:py-20">
      <div className="mx-auto mb-8 flex max-w-xs items-end justify-center gap-3">
        {[["citrus", "aromatic"], ["amber", "vanilla"], ["rose", "woody"]].map(([a, b], i) => (
          <BottleStage key={i} name={`${a}${b}`} accords={[{ name: a, strength: 60 }, { name: b, strength: 40 }]} className={i === 1 ? "w-28" : "w-20 opacity-70"} />
        ))}
      </div>
      <h1 className="text-[2.25rem] leading-tight">Start with what you own</h1>
      <p className="mt-3 text-muted-foreground">Add the bottles on your shelf; five is a good start. Search covers 40,000+ fragrances, typos and all.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/app/add" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ink px-5 font-medium text-ink-foreground">
          <Plus className="size-4" aria-hidden="true" /> Add your first bottle
        </Link>
        <Link href="/app/preferences" className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 font-medium">
          Set preferences first
        </Link>
      </div>
    </div>
  );
}
