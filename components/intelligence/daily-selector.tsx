"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, CloudRain, Droplets, LocateFixed, Sparkles, ThumbsDown } from "lucide-react";
import { BottleStage } from "@/components/fragrance/bottle-stage";
import type { DailyPick, DailyResult } from "@/lib/intelligence/daily";
import { OCCASION_LABEL, OCCASIONS, type Occasion } from "@/lib/intelligence/profile";
import { cn } from "@/lib/utils";

type Owned = { id: string; brand: string; name: string; accords: { name: string; strength: number }[] };
type Ctx = {
  occasion: Occasion;
  daypart: "day" | "night" | null;
  temperature: "cold" | "mild" | "hot" | null;
  humidity: "dry" | "humid" | null;
  sky: "clear" | "rainy" | null;
  weatherSource: "manual" | "api";
  indoors: boolean;
  desiredIntensity: "soft" | "moderate" | "strong" | null;
  mood: "fresh" | "cozy" | "confident" | "romantic" | "calm" | null;
  excluded: string[];
};
type Response = (DailyResult & { requestId: string | null; explanation?: { text: string; source: "ai" | "template" } }) | { code: string; message: string };

const FACTOR_LABEL: Record<string, string> = { occasion: "Occasion", weather: "Weather", intensity: "Intensity", preference: "Your taste", daypart: "Time of day", rotation: "Rotation" };
const REASONS = [
  ["too_strong", "Too strong"],
  ["too_weak", "Too weak"],
  ["poor_context", "Wrong for today"],
  ["dislike_scent", "Don't like it"],
  ["other", "Other"],
] as const;

function Chips<T extends string>({ label, value, options, onChange, allowNone = false }: { label: string; value: T | null; options: readonly (readonly [T, string])[]; onChange: (v: T | null) => void; allowNone?: boolean }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5" role="radiogroup">
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(value === v && allowNone ? null : v)}
            className={cn("min-h-9 rounded-full border px-3.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", value === v ? "border-ink bg-ink text-ink-foreground" : "border-border bg-card hover:border-foreground/40")}
          >
            {l}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function DailySelector({ owned }: { owned: Owned[] }) {
  const [ctx, setCtx] = useState<Ctx>({ occasion: "casual", daypart: new Date().getHours() >= 17 ? "night" : "day", temperature: null, humidity: null, sky: null, weatherSource: "manual", indoors: false, desiredIntensity: null, mood: null, excluded: [] });
  // How many of the tucked-away options are in use (shown on the "More options" summary).
  const moreSet = [ctx.desiredIntensity, ctx.indoors || null, ctx.mood, ctx.excluded.length || null].filter(Boolean).length;
  const [res, setRes] = useState<Response | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState<string | null>(null);
  const req = useRef(0);
  const byId = new Map(owned.map((o) => [o.id, o]));

  useEffect(() => {
    const id = ++req.current;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch("/api/intelligence/daily-pick", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            occasion: ctx.occasion,
            daypart: ctx.daypart ?? undefined,
            indoors: ctx.indoors,
            desiredIntensity: ctx.desiredIntensity ?? undefined,
            mood: ctx.mood ?? undefined,
            excludedFragranceIds: ctx.excluded,
            weather: ctx.temperature ? { temperature: ctx.temperature, humidity: ctx.humidity ?? undefined, sky: ctx.sky ?? undefined, source: ctx.weatherSource } : undefined,
          }),
        });
        const body = (await r.json()) as Response;
        if (id === req.current) setRes(body);
      } catch {
        if (id === req.current) setRes({ code: "unavailable", message: "Couldn't reach Sillage. Check your connection and try again." });
      } finally {
        if (id === req.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [ctx]);

  const useLocation = () => {
    if (!("geolocation" in navigator)) return setLocating("Your browser can't share location. Choose the weather below instead.");
    setLocating("Asking for permission…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch("/api/intelligence/weather", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: pos.coords.latitude, lon: pos.coords.longitude }) });
          const w = await r.json();
          if (!r.ok) throw new Error(w.message);
          setCtx((c) => ({ ...c, temperature: w.temperature, humidity: w.humidity, sky: w.sky, weatherSource: "api" }));
          setLocating(`Live: ${w.celsius}°C, ${w.humidity}, ${w.sky}. Location wasn't stored.`);
        } catch (e) {
          setLocating(e instanceof Error ? e.message : "Live weather unavailable. Choose it below.");
        }
      },
      () => setLocating("No problem: choose the weather below instead."),
      { maximumAge: 600_000, timeout: 8000 },
    );
  };

  const set = <K extends keyof Ctx>(k: K, v: Ctx[K]) => setCtx((c) => ({ ...c, [k]: v, ...(k === "temperature" || k === "humidity" || k === "sky" ? { weatherSource: "manual" as const } : {}) }));

  if (owned.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <p className="font-heading text-2xl">Nothing to choose from yet</p>
        <p className="mt-2 text-sm text-muted-foreground">The selector only ever picks from bottles you own. Add a few first.</p>
        <Link href="/app/add" className="mt-4 inline-block text-sm text-primary underline-offset-4 hover:underline">
          Add bottles →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:gap-8">
      {/* On a phone the answer comes first; the controls follow (lg: side by side, controls left). */}
      <form id="today-context" className="order-2 grid scroll-mt-24 content-start gap-6 self-start rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6 lg:order-1" onSubmit={(e) => e.preventDefault()} aria-label="Today's context">
        <Chips label="Occasion" value={ctx.occasion} options={OCCASIONS.map((o) => [o, OCCASION_LABEL[o]] as const)} onChange={(v) => v && set("occasion", v)} />
        <Chips label="Time of day" value={ctx.daypart} options={[["day", "Daytime"], ["night", "Evening"]] as const} onChange={(v) => set("daypart", v)} allowNone />
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Weather</span>
            <button type="button" onClick={useLocation} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              <LocateFixed className="size-3.5" aria-hidden="true" /> Use my local weather
            </button>
          </div>
          {locating && (
            <p className="text-xs text-muted-foreground" role="status">
              {locating}
            </p>
          )}
          <Chips label="Temperature" value={ctx.temperature} options={[["cold", "Cold"], ["mild", "Mild"], ["hot", "Hot"]] as const} onChange={(v) => set("temperature", v)} allowNone />
          {ctx.temperature && (
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={ctx.humidity === "humid"} onChange={(e) => set("humidity", e.target.checked ? "humid" : "dry")} className="size-4 accent-[var(--primary)]" />
                <Droplets className="size-4 text-muted-foreground" aria-hidden="true" /> Humid
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={ctx.sky === "rainy"} onChange={(e) => set("sky", e.target.checked ? "rainy" : "clear")} className="size-4 accent-[var(--primary)]" />
                <CloudRain className="size-4 text-muted-foreground" aria-hidden="true" /> Rainy
              </label>
            </div>
          )}
        </div>
        <details className="group border-t pt-4">
          <summary className="flex cursor-pointer items-center justify-between text-sm font-medium select-none">
            <span>More options{moreSet ? <span className="font-normal text-muted-foreground"> · {moreSet} set</span> : null}</span>
            <span className="text-xs font-normal text-muted-foreground">Strength, mood, skip a bottle</span>
          </summary>
          <div className="mt-4 grid gap-6">
            <Chips label="How strong" value={ctx.desiredIntensity} options={[["soft", "Soft"], ["moderate", "Moderate"], ["strong", "Strong"]] as const} onChange={(v) => set("desiredIntensity", v)} allowNone />
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ctx.indoors} onChange={(e) => set("indoors", e.target.checked)} className="size-4 accent-[var(--primary)]" /> Mostly indoors, close to people
            </label>
            <Chips label="Mood (optional)" value={ctx.mood} options={[["fresh", "Fresh"], ["cozy", "Cozy"], ["confident", "Confident"], ["romantic", "Romantic"], ["calm", "Calm"]] as const} onChange={(v) => set("mood", v)} allowNone />
            <fieldset>
              <legend className="mb-2.5 text-sm font-medium">Not today</legend>
              <div className="flex flex-wrap gap-1.5">
                {owned.map((o) => {
                  const on = ctx.excluded.includes(o.id);
                  return (
                    <button key={o.id} type="button" aria-pressed={on} onClick={() => set("excluded", on ? ctx.excluded.filter((x) => x !== o.id) : [...ctx.excluded, o.id])} className={cn("rounded-full border px-3 py-1 text-xs", on ? "border-destructive/50 text-destructive line-through" : "border-border text-muted-foreground hover:border-foreground/40")}>
                      {o.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </details>
      </form>

      <div aria-live="polite" aria-busy={loading} className={cn("order-1 transition-opacity lg:order-2", loading && res && "opacity-60")}>
        <p className="mb-3 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground lg:hidden">
          <span>
            For {OCCASION_LABEL[ctx.occasion].toLowerCase()}
            {ctx.daypart ? ` · ${ctx.daypart === "day" ? "daytime" : "evening"}` : ""}
            {ctx.temperature ? ` · ${ctx.temperature}` : ""}
          </span>
          <a href="#today-context" className="text-primary underline underline-offset-2">
            Adjust
          </a>
        </p>
        {!res && <div className="h-96 animate-pulse rounded-2xl border bg-muted/40" role="status" aria-label="Choosing" />}
        {res && "code" in res && (
          <p role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">
            {res.message}
          </p>
        )}
        {res && "status" in res && res.status === "empty" && (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-2xl">No pick today</p>
            <p className="mt-2 text-sm text-muted-foreground">{res.message}</p>
          </div>
        )}
        {res && "status" in res && res.status === "ok" && (
          <div className="grid gap-6">
            <TopPick pick={res.picks[0]} owned={byId.get(res.picks[0].fragranceId)} requestId={res.requestId} explanation={res.explanation} onlyOne={res.onlyOne} />
            {res.picks.length > 1 && (
              <div>
                <p className="section-title mb-3">Other good options</p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {res.picks.slice(1).map((p) => (
                    <li key={p.fragranceId} className="rounded-2xl border bg-card shadow-[var(--shadow-card)] p-4">
                      <div className="flex items-center gap-3">
                        <BottleStage name={p.name} accords={byId.get(p.fragranceId)?.accords ?? []} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-muted-foreground">{p.brand}</p>
                          <p className="truncate text-[15px] font-medium">{p.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{p.factors.slice().sort((a, b) => b.value * b.weight - a.value * a.weight)[0]?.text}</p>
                        </div>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums" title="Estimated fit">{p.score}%</span>
                      </div>
                      <Feedback requestId={res.requestId} fragranceId={p.fragranceId} compact />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Chosen from your {res.considered} bottles using community data, so treat it as a starting point.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TopPick({ pick, owned, requestId, explanation, onlyOne }: { pick: DailyPick; owned?: Owned; requestId: string | null; explanation?: { text: string; source: "ai" | "template" }; onlyOne: boolean }) {
  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-card)]">
      <div className="grid gap-6 p-5 sm:grid-cols-[13rem_1fr] sm:gap-8 sm:p-7">
        <BottleStage name={pick.name} accords={owned?.accords ?? []} size="lg" className="mx-auto max-w-[13rem]" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">Today&apos;s pick</span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium tabular-nums">{pick.score}% fit</span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{pick.confidence[0].toUpperCase() + pick.confidence.slice(1)} confidence</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{pick.brand}</p>
          <h2 className="text-[2.25rem] leading-[1.05]">
            <Link href={`/app/fragrance/${pick.fragranceId}`} className="hover:underline">
              {pick.name}
            </Link>
          </h2>
          {explanation && (
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed">
              {explanation.text}
              {explanation.source === "ai" && (
                <span className="ml-1.5 inline-flex translate-y-0.5 text-muted-foreground" title="Summary written by AI from the reasons below">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">(summary written by AI from the reasons below)</span>
                </span>
              )}
            </p>
          )}
          {onlyOne && <p className="mt-2 text-sm text-warning">It&apos;s the only eligible bottle today, so it wins by default.</p>}
          <div className="mt-6 rounded-xl bg-muted/60 p-4">
            <p className="mb-3 text-sm font-medium">Why this pick</p>
            <dl className="grid gap-2.5">
              {pick.factors.map((f) => (
                <div key={f.key} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-sm">
                  <dt className="text-muted-foreground">{FACTOR_LABEL[f.key]}</dt>
                  <dd>
                    {f.text}
                    <span className="mt-1 block h-1 rounded-full bg-border" aria-hidden="true">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(f.value * 100)}%` }} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {pick.caveats.length > 0 && <p className="mt-3 text-xs text-warning">{pick.caveats.join(" · ")}</p>}
          <Feedback requestId={requestId} fragranceId={pick.fragranceId} />
        </div>
      </div>
    </article>
  );
}

function Feedback({ requestId, fragranceId, compact = false }: { requestId: string | null; fragranceId: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "wore" | "rejected" | "asking">("idle");
  const [error, setError] = useState<string | null>(null);
  const send = async (action: "wore" | "not_for_me", reason?: string) => {
    if (!requestId) return;
    setError(null);
    const r = await fetch("/api/intelligence/daily-pick/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId, fragranceId, action, reason }) });
    if (!r.ok) return setError((await r.json()).message);
    setState(action === "wore" ? "wore" : "rejected");
  };
  if (state === "wore") return <p className={cn("flex items-center gap-1 text-sm text-success", compact ? "mt-3" : "mt-6")}><Check className="size-4" aria-hidden="true" /> Logged as worn today</p>;
  if (state === "rejected") return <p className={cn("text-sm text-muted-foreground", compact ? "mt-3" : "mt-6")}>Noted. It&apos;ll count a little against this bottle in similar contexts.</p>;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", compact ? "mt-3" : "mt-6")}>
      {state === "asking" ? (
        <>
          <span className="text-xs text-muted-foreground">Why?</span>
          {REASONS.map(([v, l]) => (
            <button key={v} type="button" onClick={() => send("not_for_me", v)} className="rounded-full border border-border bg-card px-2.5 py-1 text-xs hover:border-foreground/40">
              {l}
            </button>
          ))}
        </>
      ) : (
        <>
          <button type="button" disabled={!requestId} onClick={() => send("wore")} className={cn("inline-flex items-center gap-1.5 rounded-full bg-ink font-medium text-ink-foreground", compact ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm")}>
            <Check className="size-4" aria-hidden="true" /> Wore this
          </button>
          <button type="button" disabled={!requestId} onClick={() => setState("asking")} className={cn("inline-flex items-center gap-1.5 rounded-full border border-border bg-card", compact ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm")}>
            <ThumbsDown className="size-4" aria-hidden="true" /> Not for me
          </button>
        </>
      )}
      {error && <span className="text-xs text-destructive" role="alert">{error}</span>}
    </div>
  );
}
