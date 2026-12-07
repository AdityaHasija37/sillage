"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { BottleStage } from "@/components/fragrance/bottle-stage";
import type { PairPrediction, PairSuggestion } from "@/lib/intelligence/lab";
import type { Experiment } from "@/lib/intelligence/service";
import { cn } from "@/lib/utils";

type Owned = {
  id: string;
  brand: string;
  name: string;
  accords: { name: string; strength: number }[];
};
type Ok = Extract<PairPrediction, { status: "ok" }>;

export function ScentLab({
  owned,
  initialExperiments,
  suggestions = [],
}: {
  owned: Owned[];
  initialExperiments: Experiment[];
  suggestions?: PairSuggestion[];
}) {
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [pred, setPred] = useState<
    PairPrediction | { status: "error"; message: string } | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<"a_first" | "b_first" | "together">(
    "a_first",
  );
  const [showRatio, setShowRatio] = useState(true);
  const [experiments, setExperiments] = useState(initialExperiments);
  const benchRef = useRef<HTMLElement>(null);
  /** Load a pair onto the bench (from a suggestion or the notebook) and bring the bench into view. */
  const pickPair = (x: string, y: string) => {
    setA(x);
    setB(y);
    benchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const req = useRef(0);
  const byId = new Map(owned.map((o) => [o.id, o]));

  useEffect(() => {
    if (!a || !b) return;
    const id = ++req.current;
    (async () => {
      setLoading(true);
      try {
        const r = await fetch("/api/scent-lab/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fragranceAId: a, fragranceBId: b }),
        });
        const body = await r.json();
        if (id === req.current)
          setPred(r.ok ? body : { status: "error", message: body.message });
      } catch {
        if (id === req.current)
          setPred({ status: "error", message: "Couldn't reach Sillage." });
      } finally {
        if (id === req.current) setLoading(false);
      }
    })();
  }, [a, b]);

  const refresh = async () => {
    const r = await fetch("/api/scent-lab/experiments");
    if (r.ok) setExperiments(await r.json());
  };

  const save = async () => {
    if (!a || !b) return;
    const r = await fetch("/api/scent-lab/experiments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fragranceAId: a,
        fragranceBId: b,
        applicationOrder: order,
      }),
    });
    const body = await r.json();
    if (!r.ok) return toast.error(body.message);
    toast.success("Saved to your lab notebook");
    await refresh();
  };

  if (owned.length < 2) {
    return (
      <div className="rounded-2xl border border-dashed bg-card/50 p-10 text-center">
        <p className="font-heading text-2xl">You need two bottles to layer</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Scent Lab only pairs fragrances you own.
        </p>
      </div>
    );
  }

  const ok = pred && pred.status === "ok" ? (pred as Ok) : null;
  const A = a ? byId.get(a) : null;
  const B = b ? byId.get(b) : null;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      {/* The bench */}
      <section
        ref={benchRef}
        aria-label="Choose two bottles"
        className="scroll-mt-24 rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.1fr]">
          <div className="relative col-span-full grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2">
            <Slot
              label="Bottle A"
              value={a}
              other={b}
              owned={owned}
              onChange={setA}
            />
            <Slot
              label="Bottle B"
              value={b}
              other={a}
              owned={owned}
              onChange={setB}
            />
            <span
              className="pointer-events-none absolute top-[calc(50%-1.5rem)] left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-card shadow-[var(--shadow-card)]"
              aria-hidden="true"
            >
              <Plus className="size-4 text-muted-foreground" />
            </span>
          </div>
          <div
            className={cn(
              "flex flex-col justify-between rounded-2xl bg-ink p-5 text-ink-foreground transition-opacity",
              !ok && !loading && "opacity-90",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink-foreground/80">
                Predicted match
              </p>
              {ok && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">
                  {cap(ok.confidence)} confidence
                </span>
              )}
            </div>
            <div className="my-4 flex items-end gap-4">
              <p className="font-heading text-6xl leading-none tabular-nums">
                {loading ? "…" : ok ? ok.score : "–"}
              </p>
              <p className="pb-1 text-sm text-ink-foreground/60">/ 100</p>
            </div>
            <p className="text-sm leading-relaxed text-ink-foreground/70">
              {ok
                ? "An estimate from accords and community data. Wear it to find out."
                : "Choose two bottles you own to see how they might layer."}
            </p>
          </div>
        </div>
        {!a && !b && suggestions.length > 0 && (
          <div className="mt-5 border-t pt-4">
            <p className="mb-2.5 text-sm font-medium">
              Good pairs to try from your shelf
            </p>
            <ul className="flex flex-wrap gap-2">
              {suggestions.map((s) => {
                const sa = byId.get(s.aId);
                const sb = byId.get(s.bId);
                if (!sa || !sb) return null;
                return (
                  <li key={`${s.aId}:${s.bId}`}>
                    <button
                      type="button"
                      onClick={() => pickPair(s.aId, s.bId)}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-sm hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {sa.name}{" "}
                      <Plus
                        className="size-3 text-muted-foreground"
                        aria-hidden="true"
                      />{" "}
                      {sb.name}
                      <span className="rounded-full bg-accent px-1.5 text-xs font-medium text-accent-foreground tabular-nums">
                        {s.score}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <div aria-live="polite">
        {pred && pred.status === "error" && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {pred.message}
          </p>
        )}
        {pred &&
          (pred.status === "insufficient" || pred.status === "invalid") && (
            <div className="rounded-2xl border border-dashed bg-card/50 p-6">
              <p className="section-title">Not enough to go on</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {pred.message}
              </p>
            </div>
          )}
        {ok && A && B && (
          <section
            aria-label="Prediction"
            className="grid gap-4 lg:grid-cols-[1.2fr_1fr]"
          >
            <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
              <h2 className="section-title">How it might smell</h2>
              <p className="mt-2 text-[15px] leading-relaxed">{ok.character}</p>
              <div className="mt-5">
                <div
                  className="flex h-2.5 gap-0.5 overflow-hidden rounded-full"
                  aria-hidden="true"
                >
                  {ok.dominantAccordHypotheses.map((d, i) => (
                    <span
                      key={d.tag}
                      style={{ flexGrow: d.share }}
                      className={cn(
                        i === 0
                          ? "bg-primary"
                          : i === 1
                            ? "bg-primary/60"
                            : "bg-primary/30",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {ok.dominantAccordHypotheses
                    .map((d) => `${d.tag} ${d.share}%`)
                    .join(" · ")}
                </p>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-success">
                    Why it might work
                  </p>
                  <ul className="mt-2 grid gap-1.5 text-sm">
                    {ok.complementFactors.length ? (
                      ok.complementFactors.map((f) => (
                        <li key={f} className="flex gap-2">
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          {f}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground">
                        No classic complement found
                      </li>
                    )}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium text-warning">
                    Watch out for
                  </p>
                  <ul className="mt-2 grid gap-1.5 text-sm">
                    {ok.cautionFactors.length ? (
                      ok.cautionFactors.map((f) => (
                        <li key={f} className="flex gap-2">
                          <AlertTriangle
                            className="mt-0.5 size-4 shrink-0 text-warning"
                            aria-hidden="true"
                          />
                          {f}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground">
                        No known tension
                      </li>
                    )}
                  </ul>
                </div>
              </div>
              <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t pt-4 text-sm">
                <div>
                  <dt className="label">Intensity</dt>
                  <dd className="mt-0.5">
                    {cap(ok.predictedIntensity ?? "unknown")}
                  </dd>
                </div>
                {ok.occasionFit.length > 0 && (
                  <div>
                    <dt className="label">Best for</dt>
                    <dd className="mt-0.5">
                      {cap(
                        ok.occasionFit
                          .map((o) => o.label.toLowerCase())
                          .join(", "),
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="grid content-start gap-4">
              <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)]">
                <h2 className="section-title">Try it</h2>
                <label className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={showRatio}
                    onChange={(e) => setShowRatio(e.target.checked)}
                    className="size-3.5 accent-[var(--primary)]"
                  />{" "}
                  Show a starting suggestion
                </label>
                {showRatio && (
                  <p className="mt-3 rounded-xl bg-muted/60 px-3.5 py-3 text-sm leading-relaxed">
                    {ok.suggestedStartingApplication.text}
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Patch-test if your skin is sensitive, and go lighter than you
                  think: two scents add up.
                </p>
                <fieldset className="mt-4">
                  <legend className="mb-2 text-sm font-medium">
                    Which goes on first?
                  </legend>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup">
                    {(
                      [
                        ["a_first", `${A.name} first`],
                        ["b_first", `${B.name} first`],
                        ["together", "Side by side"],
                      ] as const
                    ).map(([v, l]) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={order === v}
                        onClick={() => setOrder(v)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-medium",
                          order === v
                            ? "border-ink bg-ink text-ink-foreground"
                            : "border-border bg-background hover:border-foreground/40",
                        )}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <button
                  type="button"
                  onClick={save}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-ink-foreground hover:bg-[color-mix(in_oklch,var(--ink),white_14%)]"
                >
                  Save to lab notebook
                </button>
              </div>
              <details className="group rounded-2xl border bg-card px-5 py-4 shadow-[var(--shadow-card)]">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                  How the score breaks down
                  <ChevronDown
                    className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <dl className="mt-4 grid gap-2.5">
                  {ok.components.map((c) => (
                    <div
                      key={c.key}
                      className="grid grid-cols-[1fr_5rem_2rem] items-center gap-3 text-sm"
                    >
                      <dt>{c.label}</dt>
                      <dd
                        className="h-1.5 rounded-full bg-muted"
                        aria-hidden="true"
                      >
                        {c.value != null && (
                          <span
                            className="block h-full rounded-full bg-primary"
                            style={{ width: `${c.value}%` }}
                          />
                        )}
                      </dd>
                      <dd className="text-right tabular-nums">
                        {c.value ?? "n/a"}
                      </dd>
                    </div>
                  ))}
                </dl>
                {ok.personalization !== 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Includes {ok.personalization > 0 ? "+" : ""}
                    {ok.personalization} points from your past results.
                  </p>
                )}
              </details>
            </div>
          </section>
        )}
      </div>

      <Notebook
        experiments={experiments}
        byId={byId}
        onChange={refresh}
        onOpen={pickPair}
      />
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Slot({
  label,
  value,
  other,
  owned,
  onChange,
}: {
  label: string;
  value: string | null;
  other: string | null;
  owned: Owned[];
  onChange: (id: string | null) => void;
}) {
  const chosen = owned.find((o) => o.id === value);
  return (
    <div className="grid min-w-0 gap-2.5">
      {chosen ? (
        <BottleStage name={chosen.name} accords={chosen.accords} className="aspect-[4/3]" />
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-dashed bg-background text-sm text-muted-foreground">
          {label}
        </div>
      )}
      <label className="sr-only" htmlFor={`slot-${label}`}>
        {label}
      </label>
      <select
        id={`slot-${label}`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="h-10 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <option value="">Choose {label.toLowerCase()}…</option>
        {owned.map((o) => (
          <option key={o.id} value={o.id} disabled={o.id === other}>
            {o.brand} {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function Notebook({
  experiments,
  byId,
  onChange,
  onOpen,
}: {
  experiments: Experiment[];
  byId: Map<string, Owned>;
  onChange: () => void;
  onOpen: (a: string, b: string) => void;
}) {
  return (
    <section aria-labelledby="notebook-h">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="notebook-h" className="section-title !text-lg">
          Lab notebook
        </h2>
        <span className="text-sm text-muted-foreground">
          {experiments.length} saved
        </span>
      </div>
      {experiments.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card/50 p-6 text-sm text-muted-foreground">
          Saved pairings appear here. After you wear one, log how it went: your
          predictions and results stay side by side.
        </p>
      ) : (
        <ul className="grid gap-3">
          {experiments.map((e) => (
            <ExperimentRow
              key={e.id}
              e={e}
              accordsA={byId.get(e.a.id)?.accords ?? e.a.accords}
              accordsB={byId.get(e.b.id)?.accords ?? e.b.accords}
              onChange={onChange}
              onOpen={
                byId.has(e.a.id) && byId.has(e.b.id)
                  ? () => onOpen(e.a.id, e.b.id)
                  : undefined
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function ExperimentRow({
  e,
  accordsA,
  accordsB,
  onChange,
  onOpen,
}: {
  e: Experiment;
  accordsA: Owned["accords"];
  accordsB: Owned["accords"];
  onChange: () => void;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [intensity, setIntensity] = useState<
    "soft" | "moderate" | "strong" | null
  >(null);
  const [repeat, setRepeat] = useState<boolean | null>(null);
  const [notes, setNotes] = useState("");
  const avg = e.feedback.length
    ? e.feedback.reduce((s, f) => s + f.rating, 0) / e.feedback.length
    : null;
  const first = e.applicationOrder === "b_first" ? e.b.name : e.a.name;

  const submit = async () => {
    const r = await fetch(`/api/scent-lab/experiments/${e.id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, intensity, repeat, notes: notes || null }),
    });
    const body = await r.json();
    if (!r.ok) return toast.error(body.message);
    toast.success(
      "Logged. Future predictions for similar pairs will take it into account.",
    );
    setOpen(false);
    onChange();
  };
  const remove = async () => {
    const r = await fetch(`/api/scent-lab/experiments/${e.id}`, {
      method: "DELETE",
    });
    if (r.ok) onChange();
    else toast.error("Couldn't delete it.");
  };

  return (
    <li className="grid gap-4 rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] sm:grid-cols-[auto_1fr_auto] sm:p-5">
      <div className="flex gap-1.5">
        <BottleStage size="sm" name={e.a.name} accords={accordsA} />
        <BottleStage size="sm" name={e.b.name} accords={accordsB} />
      </div>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold leading-snug">
          {e.a.name} <span className="text-muted-foreground">+</span> {e.b.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {e.applicationOrder === "together"
            ? "Side by side"
            : `${first} first`}{" "}
          · saved{" "}
          {new Date(e.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-muted px-2.5 py-1">
            <span className="text-muted-foreground">Predicted </span>
            <span className="font-medium tabular-nums">
              {e.prediction.score}
            </span>
            <span className="text-muted-foreground"> / 100</span>
          </span>
          <span className="rounded-full bg-muted px-2.5 py-1">
            <span className="text-muted-foreground">You rated </span>
            {avg == null ? (
              <span className="text-muted-foreground">not worn yet</span>
            ) : (
              <span className="font-medium tabular-nums">
                {avg.toFixed(1)} / 5
              </span>
            )}
            {e.feedback.length > 1 && (
              <span className="text-muted-foreground">
                {" "}
                ({e.feedback.length} wears)
              </span>
            )}
          </span>
        </div>
        {e.feedback[0]?.notes && (
          <p className="mt-2 text-sm text-muted-foreground">
            “{e.feedback[0].notes}”
          </p>
        )}
        {open && (
          <div className="mt-4 grid gap-3 rounded-xl border bg-background p-4">
            <fieldset>
              <legend className="mb-1 text-sm font-medium">
                How did it go?
              </legend>
              <div className="flex gap-1" role="radiogroup">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} of 5`}
                    onClick={() => setRating(n)}
                    className="p-1"
                  >
                    <Star
                      className={cn(
                        "size-6",
                        n <= rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-4 text-sm">
              <fieldset className="flex items-center gap-1.5">
                <legend className="mr-2 inline font-medium">Felt</legend>
                {(["soft", "moderate", "strong"] as const).map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={intensity === i}
                    onClick={() => setIntensity(intensity === i ? null : i)}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs",
                      intensity === i
                        ? "border-ink bg-ink text-ink-foreground"
                        : "border-border bg-card",
                    )}
                  >
                    {i}
                  </button>
                ))}
              </fieldset>
              <label className="inline-flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={repeat === true}
                  onChange={(ev) => setRepeat(ev.target.checked)}
                  className="size-4 accent-[var(--primary)]"
                />{" "}
                I&apos;d wear it again
              </label>
            </div>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">Notes (private, optional)</span>
              <textarea
                value={notes}
                onChange={(ev) => setNotes(ev.target.value.slice(0, 500))}
                rows={2}
                className="rounded-xl border border-input bg-card p-2.5 text-sm"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!rating}
                onClick={submit}
                className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm text-ink-foreground disabled:opacity-50"
              >
                Log this wear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-9 rounded-full px-3 text-sm text-muted-foreground"
              >
                Cancel
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your result is stored next to the prediction; the prediction
              itself never changes.
            </p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1 self-start">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium shadow-[var(--shadow-card)] hover:bg-muted"
          >
            Log a wear
          </button>
        )}
        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${e.a.name} + ${e.b.name} on the bench`}
            className="inline-flex h-9 items-center rounded-full px-3 text-xs text-primary hover:underline"
          >
            Open on bench
          </button>
        )}
        <button
          type="button"
          onClick={remove}
          aria-label={`Delete ${e.a.name} + ${e.b.name}`}
          className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden="true" /> Delete
        </button>
        {e.prediction.cautionFactors.length > 0 && (
          <span
            className="inline-flex items-center gap-1 text-xs text-warning"
            title={e.prediction.cautionFactors.join("; ")}
          >
            <AlertTriangle className="size-3.5" aria-hidden="true" /> caution
          </span>
        )}
      </div>
    </li>
  );
}
