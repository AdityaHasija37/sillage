"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Compass,
  Heart,
  Layers,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  addWishlistAction,
  discoverAction,
  feedbackAction,
  type DiscoverResponse,
  type RecommendationCard,
} from "@/app/(app)/app/actions";
import {
  FAMILY_LABEL,
  PRICE_BAND_LABEL,
  type Season,
} from "@/lib/domain/fragrance";
import { MODE_WEIGHTS, type Mode } from "@/lib/recommendation/engine";
import { MODE_LABEL, RELAXATION } from "@/lib/recommendation/explain";
import { cn } from "@/lib/utils";
import { BottleStage } from "@/components/fragrance/bottle-stage";
import { Rating } from "@/components/fragrance/bits";

const MODE_ICON = {
  similar: Sparkles,
  different: Compass,
  gaps: Layers,
} as const;
const selectClass =
  "h-10 w-full rounded-xl border border-border bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

type Filters = {
  budgetMax: string;
  season: Season | "";
  daypart: "day" | "night" | "";
  performance: "soft" | "moderate" | "strong" | "";
  includeAlternatives: boolean;
};

export function Discover({
  defaultBudget,
  ownedCount,
  initialMode,
  defaultIncludeAlternatives = true,
  initialSeason = "",
  initialDaypart = "",
}: {
  defaultBudget: number | null;
  ownedCount: number;
  initialMode: Mode;
  defaultIncludeAlternatives?: boolean;
  initialSeason?: Season | "";
  initialDaypart?: "day" | "night" | "";
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [filters, setFilters] = useState<Filters>({
    budgetMax: defaultBudget ? String(defaultBudget) : "",
    season: initialSeason,
    daypart: initialDaypart,
    performance: "",
    includeAlternatives: defaultIncludeAlternatives,
  });
  const [res, setRes] = useState<DiscoverResponse | null>(null);
  const [pending, start] = useTransition();
  const ran = useRef(false);

  const run = (m: Mode = mode, f: Filters = filters) =>
    start(async () => {
      const budget = Number(f.budgetMax);
      setRes(
        await discoverAction({
          mode: m,
          budgetMax:
            f.budgetMax && budget >= 10
              ? Math.min(5000, Math.round(budget))
              : null,
          season: f.season || null,
          daypart: f.daypart || null,
          performance: f.performance || null,
          includeAlternatives: f.includeAlternatives,
        }),
      );
    });

  // Rank straight away: arriving from a "fill this gap" link should show the answer, not a form.
  useEffect(() => {
    if (ran.current || ownedCount === 0) return;
    ran.current = true;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (ownedCount === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <p className="font-heading text-2xl">Add a few fragrances first</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Recommendations start from what you own. One bottle is enough to
          begin; five gives much better results.
        </p>
        <Link
          href="/app/add"
          className="mt-4 inline-block font-medium text-primary hover:underline"
        >
          Add fragrances →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="sr-only">What are you looking for?</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {(Object.keys(MODE_LABEL) as Mode[]).map((m) => {
            const active = mode === m;
            const Icon = MODE_ICON[m];
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setMode(m);
                  run(m);
                }}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-row sm:items-start sm:gap-3 sm:p-4 sm:text-left",
                  active
                    ? "border-ink bg-card shadow-[var(--shadow-raised)]"
                    : "border-border bg-card/60 hover:border-foreground/30 hover:bg-card",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    active
                      ? "bg-ink text-ink-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium sm:text-[15px]">
                    {MODE_LABEL[m].title}
                  </span>
                  <span className="mt-0.5 hidden text-sm leading-snug text-muted-foreground sm:block">
                    {MODE_LABEL[m].blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted-foreground sm:hidden">
          {MODE_LABEL[mode].blurb}
        </p>
      </fieldset>

      <form
        className="grid grid-cols-2 items-end gap-3 rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] sm:grid-cols-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Max budget (USD)
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={10}
            max={5000}
            placeholder="Any"
            value={filters.budgetMax}
            onChange={(e) =>
              setFilters({ ...filters, budgetMax: e.target.value })
            }
            className={selectClass}
            aria-label="Max budget (USD)"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Season
          </span>
          <select
            className={selectClass}
            value={filters.season}
            onChange={(e) =>
              setFilters({
                ...filters,
                season: e.target.value as Filters["season"],
              })
            }
            aria-label="Season"
          >
            <option value="">Any season</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
            <option value="fall">Fall</option>
            <option value="winter">Winter</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Time of day
          </span>
          <select
            className={selectClass}
            value={filters.daypart}
            onChange={(e) =>
              setFilters({
                ...filters,
                daypart: e.target.value as Filters["daypart"],
              })
            }
            aria-label="Time of day"
          >
            <option value="">Any time</option>
            <option value="day">Daytime / office</option>
            <option value="night">Evening / date</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Performance
          </span>
          <select
            className={selectClass}
            value={filters.performance}
            onChange={(e) =>
              setFilters({
                ...filters,
                performance: e.target.value as Filters["performance"],
              })
            }
            aria-label="Performance"
          >
            <option value="">No preference</option>
            <option value="soft">Soft, close to skin</option>
            <option value="moderate">Moderate</option>
            <option value="strong">Long-lasting</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="col-span-2 inline-flex h-10 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-ink-foreground disabled:opacity-60 sm:col-span-4 lg:col-span-1"
        >
          {pending ? "Ranking…" : "Show suggestions"}
        </button>
        <label
          className="col-span-2 flex items-center gap-2 text-sm text-muted-foreground sm:col-span-4 lg:col-span-5"
          title="Fragrances the community says smell like a pricier one"
        >
          <input
            type="checkbox"
            checked={filters.includeAlternatives}
            onChange={(e) =>
              setFilters({ ...filters, includeAlternatives: e.target.checked })
            }
            className="size-4 accent-[var(--primary)]"
          />
          Include budget alternatives (bottles people say smell like a pricier
          one)
        </label>
      </form>

      <div aria-live="polite" aria-busy={pending}>
        {pending && !res && <ResultsSkeleton />}
        {res && !res.ok && (
          <p
            role="alert"
            className="border-l-2 border-destructive pl-3 text-sm text-destructive"
          >
            {res.error}
          </p>
        )}
        {res && res.ok && (
          <div className={cn("grid gap-6", pending && "opacity-60")}>
            {res.globalCaveats.map((c) => (
              <p
                key={c}
                className="flex items-start gap-2 border-l-2 border-warning pl-3 text-sm"
              >
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-warning"
                  aria-hidden="true"
                />{" "}
                {c}
              </p>
            ))}
            {res.cards.length === 0 ? (
              <EmptyResults
                restrictive={res.mostRestrictive}
                onRelax={() => {
                  const next = { ...filters };
                  if (res.mostRestrictive === "budget") next.budgetMax = "";
                  if (res.mostRestrictive === "season") next.season = "";
                  if (res.mostRestrictive === "daypart") next.daypart = "";
                  setFilters(next);
                  run(mode, next);
                }}
              />
            ) : (
              <ol className="grid gap-3">
                {res.cards.map((c, i) => (
                  <ResultCard
                    key={c.fragrance.id}
                    card={c}
                    rank={i + 1}
                    runId={res.runId}
                    mode={mode}
                  />
                ))}
              </ol>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              Picked from {res.considered.toLocaleString()} well-reviewed
              fragrances; prices are brand-level estimates. Left out: {res.excluded.owned} you own
              {res.excluded.dislikedNote
                ? `, ${res.excluded.dislikedNote} with notes you avoid`
                : ""}
              {res.excluded.budget
                ? `, ${res.excluded.budget} over budget`
                : ""}
              {res.excluded.tooSimilar
                ? `, ${res.excluded.tooSimilar} too close to your bottles`
                : ""}
              {res.excluded.marketing
                ? `, ${res.excluded.marketing} outside your marketing preference`
                : ""}
              {res.excluded.alternatives
                ? `, ${res.excluded.alternatives} budget alternatives`
                : ""}
              .{" "}
              <Link
                href="/how-it-works#ranking"
                className="underline underline-offset-2"
              >
                How picks are ranked
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyResults({
  restrictive,
  onRelax,
}: {
  restrictive: string | null;
  onRelax: () => void;
}) {
  const text = restrictive
    ? RELAXATION[restrictive as keyof typeof RELAXATION]
    : "";
  const canRelax =
    restrictive === "budget" ||
    restrictive === "season" ||
    restrictive === "daypart";
  return (
    <div className="rounded-2xl border border-dashed p-8 text-center">
      <p className="font-heading text-2xl">No confident matches</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {text || "Nothing in the catalog fits all of these filters."}
      </p>
      {canRelax && (
        <button
          type="button"
          className="mt-4 inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium hover:border-foreground/40"
          onClick={onRelax}
        >
          Relax that filter and retry
        </button>
      )}
      {restrictive === "dislikedNote" && (
        <Link
          href="/app/preferences"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          Review disliked notes →
        </Link>
      )}
    </div>
  );
}

const COMPONENT_LABEL = {
  preference: "Taste fit",
  objective: "Mode goal",
  budget: "Budget",
  context: "Season & time",
  performance: "Performance",
} as const;

function ResultCard({
  card,
  rank,
  runId,
  mode,
}: {
  card: RecommendationCard;
  rank: number;
  runId: string | null;
  mode: Mode;
}) {
  const f = card.fragrance;
  const [open, setOpen] = useState(false);
  const [allReasons, setAllReasons] = useState(false);
  const [reaction, setReaction] = useState<"relevant" | "not_relevant" | null>(
    null,
  );
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const react = (r: "relevant" | "not_relevant") =>
    runId &&
    start(async () => {
      const res = await feedbackAction(runId, f.id, r);
      if (res.ok) setReaction(r);
      else toast.error(res.error);
    });

  const save = () =>
    start(async () => {
      const r = await addWishlistAction(f.id);
      if (r.ok || r.error.startsWith("Already")) setSaved(true);
      else toast.error(r.error);
    });

  return (
    <li className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-3 sm:grid-cols-[7.5rem_1fr_auto] sm:gap-x-5">
        <div className="relative sm:row-span-2">
          <BottleStage
            name={f.name}
            accords={f.accords.map((name, i) => ({
              name,
              strength: 100 - i * 22,
            }))}
            className="rounded-xl"
          />
          <span
            className="absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-full bg-card/90 text-xs font-semibold tabular-nums shadow-[var(--shadow-card)]"
            aria-label={`Rank ${rank}`}
          >
            {rank}
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">
            {f.brand} · {f.family ? FAMILY_LABEL[f.family] : "Family unknown"}
            {f.priceBand && ` · est. ${PRICE_BAND_LABEL[f.priceBand]}`}
          </p>
          <h3 className="mt-0.5 font-sans text-lg leading-snug font-semibold tracking-tight">
            <Link href={`/app/fragrance/${f.id}`} className="hover:underline">
              {f.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {f.accords.join(" · ")}
          </p>
        </div>
        <div className="col-start-2 -mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:block sm:text-right">
          <p className="text-sm font-semibold tabular-nums sm:font-heading sm:text-4xl sm:leading-none sm:font-normal">
            {Math.round(card.score * 100)}%
          </p>
          <p className="text-xs text-muted-foreground sm:mt-1">estimated fit</p>
          <Rating
            rating={f.rating}
            votes={f.votes}
            className="sm:mt-2 sm:justify-end"
          />
        </div>

        <div className="col-span-2 sm:col-span-2 sm:col-start-2">
          <ul aria-label="Why it fits" className="grid gap-1.5 text-sm">
            {(allReasons ? card.reasons : card.reasons.slice(0, 2)).map((r) => (
              <li key={r} className="flex gap-2">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>
                  <span className="sr-only">— </span>
                  {r}
                </span>
              </li>
            ))}
            {/* Caveats always show: they're what keeps a pick honest. */}
            {card.caveats
              .filter((c) => !c.startsWith("Price band estimated"))
              .map((c) => (
                <li key={c} className="flex gap-2 text-muted-foreground">
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0 text-warning"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="sr-only">Caveat: </span>
                    {c}
                  </span>
                </li>
              ))}
            {card.reasons.length > 2 && (
              <li>
                <button
                  type="button"
                  onClick={() => setAllReasons((v) => !v)}
                  aria-expanded={allReasons}
                  className="pl-6 text-xs font-medium text-primary hover:underline"
                >
                  {allReasons
                    ? "Show fewer reasons"
                    : `${card.reasons.length - 2} more reason${card.reasons.length - 2 === 1 ? "" : "s"}`}
                </button>
              </li>
            )}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
            <button
              type="button"
              disabled={saved || pending}
              onClick={save}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium disabled:opacity-80",
                saved
                  ? "bg-accent text-accent-foreground"
                  : "bg-ink text-ink-foreground hover:bg-[color-mix(in_oklch,var(--ink),white_14%)]",
              )}
            >
              <Heart
                className={cn("size-4", saved && "fill-current")}
                aria-hidden="true"
              />{" "}
              {saved ? "On wishlist" : "Save"}
            </button>
            <Link
              href={`/app/fragrance/${f.id}#offers-h`}
              className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            >
              Compare prices
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Details{" "}
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  open && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
            {runId && (
              <span
                className="ml-auto flex items-center gap-0.5"
                role="group"
                aria-label="Was this relevant?"
              >
                <span className={cn("mr-1 text-xs text-muted-foreground", !reaction && "hidden sm:inline")}>
                  {reaction ? "Thanks" : "Relevant?"}
                </span>
                <button
                  type="button"
                  aria-pressed={reaction === "relevant"}
                  aria-label="Relevant"
                  onClick={() => react("relevant")}
                  className={cn(
                    "rounded-full p-2 text-muted-foreground hover:bg-muted",
                    reaction === "relevant" && "bg-muted text-primary",
                  )}
                >
                  <ThumbsUp className="size-4" />
                </button>
                <button
                  type="button"
                  aria-pressed={reaction === "not_relevant"}
                  aria-label="Not relevant"
                  onClick={() => react("not_relevant")}
                  className={cn(
                    "rounded-full p-2 text-muted-foreground hover:bg-muted",
                    reaction === "not_relevant" && "bg-muted text-primary",
                  )}
                >
                  <ThumbsDown className="size-4" />
                </button>
              </span>
            )}
          </div>
          {open && (
            <div className="mt-3 max-w-lg rounded-xl bg-muted/60 p-4">
              <p className="mb-3 text-sm font-medium">Why this rank</p>
              <dl className="grid gap-2 text-sm">
                {(
                  Object.keys(
                    COMPONENT_LABEL,
                  ) as (keyof typeof COMPONENT_LABEL)[]
                ).map((k) => (
                  <div
                    key={k}
                    className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3"
                  >
                    <dt>
                      {COMPONENT_LABEL[k]}{" "}
                      <span className="text-xs text-muted-foreground">
                        ({Math.round(MODE_WEIGHTS[mode][k] * 100)}%)
                      </span>
                    </dt>
                    <dd
                      className="h-1.5 rounded-full bg-border"
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.round(card.components[k] * 100)}%`,
                        }}
                      />
                    </dd>
                    <dd className="text-right font-medium tabular-nums">
                      {Math.round(card.components[k] * 100)}
                    </dd>
                  </div>
                ))}
              </dl>
              <Link
                href={`/app/score?candidate=${f.id}`}
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                See what it would change on your shelf →
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-4" role="status">
      <span className="sr-only">Finding suggestions…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted/60" />
      ))}
    </div>
  );
}
