"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { confirmAdvisorAction } from "@/app/(app)/app/actions";
import type { AdvisorReply } from "@/lib/agent/advisor";
import { parseAnswer, type Inline } from "@/lib/agent/format";
import type { PendingAction } from "@/lib/agent/tools";
import { cn } from "@/lib/utils";

type Cited = { id: string; brand: string; name: string };
type Turn =
  | { role: "user"; text: string }
  | { role: "assistant"; reply: AdvisorReply; cited: Cited[] }
  | { role: "error"; text: string };

const SUGGESTIONS = [
  "Suggest a woody winter fragrance under $100 that isn't close to what I own",
  "How balanced is my collection, and what's it missing?",
  "What should I wear to the office tomorrow? It'll be cold.",
  "Something like my favourite, but for evenings",
];

// The conversation survives moving around the app (and a refresh) in this tab. It's per tab and per account,
// and closing the tab forgets it here; the server keeps its own copy for the model's context.
const MAX_STORED_TURNS = 40;

export function AdvisorPanel({
  storageKey,
  context,
}: {
  storageKey: string;
  context?: React.ReactNode;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(storageKey) ?? "null",
      ) as { sessionId?: string | null; turns?: Turn[] } | null;
      if (saved && Array.isArray(saved.turns)) {
        setTurns(saved.turns);
        setSessionId(saved.sessionId ?? null);
      }
    } catch {}
    setRestored(true);
  }, [storageKey]);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          sessionId,
          turns: turns
            .filter((t) => t.role !== "error")
            .slice(-MAX_STORED_TURNS),
        }),
      );
    } catch {}
  }, [restored, storageKey, sessionId, turns]);

  function newChat() {
    setTurns([]);
    setSessionId(null);
    setInput("");
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, busy]);

  async function ask(message: string) {
    const text = message.trim();
    if (!text || busy) return;
    setInput("");
    setTurns((t) => [...t, { role: "user", text }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: text }),
      });
      const body = await res.json();
      if (!res.ok)
        throw new Error(body.error ?? "The advisor is unavailable right now.");
      setSessionId(body.sessionId);
      setTurns((t) => [
        ...t,
        {
          role: "assistant",
          reply: body as AdvisorReply,
          cited: body.cited ?? [],
        },
      ]);
    } catch (e) {
      setTurns((t) => [
        ...t,
        {
          role: "error",
          text: e instanceof Error ? e.message : "Something went wrong.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {turns.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-b px-4 py-2 sm:px-5">
          <p className="text-xs text-muted-foreground">
            Follow-ups build on this conversation
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={newChat}
            disabled={busy}
          >
            <RotateCcw aria-hidden="true" />
            New chat
          </Button>
        </div>
      )}
      <div
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        aria-live="polite"
      >
        {turns.length === 0 && (
          <div className="flex min-h-full flex-col justify-center gap-6 py-2">
            <div className="grid justify-items-center gap-3 text-center">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-primary">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <p className="font-heading text-[1.75rem] leading-tight">
                What are you looking for?
              </p>
              {context}
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <li key={s} className="grid">
                  <button
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-xl border border-border bg-background px-3.5 py-3 text-left text-sm leading-snug transition-colors hover:border-foreground/30 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ol className="grid gap-6">
          {turns.map((t, i) => (
            <li key={i}>
              {t.role === "user" && (
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm leading-relaxed text-ink-foreground">
                  {t.text}
                </p>
              )}
              {t.role === "error" && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
                >
                  {t.text}
                </p>
              )}
              {t.role === "assistant" && (
                <AssistantMessage reply={t.reply} cited={t.cited} />
              )}
            </li>
          ))}
        </ol>
        {busy && <Thinking />}
        <div ref={endRef} />
      </div>
      <form
        className="border-t bg-card p-3 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-background pr-1.5 pl-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
          <label htmlFor="advisor-input" className="sr-only">
            Ask the advisor
          </label>
          <Textarea
            id="advisor-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            maxLength={600}
            rows={1}
            placeholder="Ask about a scent or an occasion…"
            className="max-h-40 min-h-11 flex-1 resize-none border-0 bg-transparent px-2 py-2.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <Button
            type="submit"
            size="icon"
            disabled={busy || !input.trim()}
            aria-label="Send"
            className="mb-1 shrink-0"
          >
            <ArrowUp aria-hidden="true" />
          </Button>
        </div>
      </form>
    </div>
  );
}

// What a typical answer goes through, paced to real timings (most answers take 6–25 s on the free model).
const STAGES = [
  { at: 0, text: "Reading your shelf and preferences" },
  { at: 2, text: "Running Sillage's ranking engine" },
  { at: 6, text: "Checking every pick against what you own" },
  { at: 11, text: "Writing the answer" },
  {
    at: 22,
    text: "Still writing: the free AI model can be slow at busy times",
  },
];

/** A staged, honest progress indicator instead of one static line during a 6–25 s wait. */
function Thinking() {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const id = setInterval(
      () => setSecs(Math.floor((Date.now() - started) / 1000)),
      500,
    );
    return () => clearInterval(id);
  }, []);
  const current = STAGES.filter((s) => secs >= s.at).length - 1;
  return (
    <div className="mt-6 flex gap-3" role="status" aria-live="polite">
      <Avatar />
      <div className="grid gap-1.5 text-sm">
        <ol className="grid gap-1">
          {STAGES.slice(0, Math.max(current + 1, 1)).map((s, i) => (
            <li
              key={s.text}
              className={cn(
                "flex items-center gap-2",
                i < current ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {i < current ? (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              {s.text}
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted-foreground tabular-nums">
          {secs}s · answers usually take 6–25 seconds
        </p>
      </div>
    </div>
  );
}

function AssistantMessage({
  reply,
  cited,
}: {
  reply: AdvisorReply;
  cited: Cited[];
}) {
  const byId = new Map(cited.map((c) => [c.id, c]));
  const inline = (parts: Inline[]) =>
    parts.map((p, i) => {
      if (p.kind === "text") return <Fragment key={i}>{p.text}</Fragment>;
      if (p.kind === "bold")
        return (
          <strong key={i} className="font-semibold">
            {p.text}
          </strong>
        );
      // Citations become links to the fragrance page, labelled with the verified name.
      const c = byId.get(p.id);
      return c ? (
        <Link
          key={i}
          href={`/app/fragrance/${c.id}`}
          aria-label={`Open ${c.brand} ${c.name}`}
          className="mx-0.5 inline-flex items-center rounded bg-accent px-1 align-baseline text-xs font-medium text-accent-foreground hover:underline"
        >
          ↗
        </Link>
      ) : null;
    });
  return (
    <div className="flex gap-3">
      <Avatar />
      <div className="grid min-w-0 flex-1 gap-3">
        <div className="grid gap-2.5 text-[15px] leading-relaxed">
          {parseAnswer(reply.text).map((b, i) =>
            b.kind === "p" ? (
              <p key={i}>{inline(b.parts)}</p>
            ) : b.kind === "ul" ? (
              <ul
                key={i}
                className="grid list-disc gap-1.5 pl-5 marker:text-primary"
              >
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ul>
            ) : (
              <ol
                key={i}
                className="grid list-decimal gap-1.5 pl-5 marker:text-primary"
              >
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ol>
            ),
          )}
        </div>
        {cited.length > 0 && (
          <ul
            className="flex flex-wrap gap-1.5"
            aria-label="Fragrances mentioned"
          >
            {cited.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/app/fragrance/${c.id}`}
                  className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:bg-muted"
                >
                  <span className="text-muted-foreground">{c.brand}</span>&nbsp;
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {reply.pendingActions.map((a, i) => (
          <PendingCard key={i} action={a} />
        ))}
        <Trace reply={reply} />
      </div>
    </div>
  );
}

function Avatar() {
  return (
    <span
      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-primary"
      aria-hidden="true"
    >
      <Sparkles className="size-3.5" />
    </span>
  );
}

function PendingCard({ action }: { action: PendingAction }) {
  const [state, setState] = useState<"idle" | "done" | "dismissed">("idle");
  const [pending, start] = useTransition();
  if (state === "dismissed") return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-accent/60 px-3.5 py-2.5 text-sm">
      <span>{action.label}?</span>
      {state === "done" ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-4" aria-hidden="true" /> Saved
        </span>
      ) : (
        <span className="flex gap-1.5">
          <Button
            size="sm"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await confirmAdvisorAction(action);
                if (r.ok) setState("done");
                else toast.error(r.error);
              })
            }
          >
            Confirm
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setState("dismissed")}
          >
            No thanks
          </Button>
        </span>
      )}
    </div>
  );
}

/** "How I got this": the agent's tool calls, model, latency, cost and grounding check. */
function Trace({ reply }: { reply: AdvisorReply }) {
  const [open, setOpen] = useState(false);
  const t = reply.trace;
  const removed =
    t.grounding.removedIds.length + t.grounding.removedPrices.length;
  return (
    <div className="text-xs text-muted-foreground">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        How I got this · {t.steps.length} step{t.steps.length === 1 ? "" : "s"}
        <ChevronDown
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="mt-2 grid gap-2 rounded-xl border bg-muted/40 p-3">
          <p>
            {t.mode === "ai" ? (
              <>
                Model <span className="font-mono">{t.model}</span> · {t.rounds}{" "}
                round{t.rounds === 1 ? "" : "s"} ·{" "}
                {(t.latencyMs / 1000).toFixed(1)}s
                {t.usage &&
                  ` · ${t.usage.inputTokens + t.usage.cacheReadTokens} in / ${t.usage.outputTokens} out tokens`}
                {t.costUsd != null
                  ? ` · ~$${t.costUsd.toFixed(4)}`
                  : t.provider === "gemini"
                    ? " · free tier"
                    : ""}
              </>
            ) : (
              <>
                Offline rule-based mode (
                {t.offlineReason === "no_api_key"
                  ? "no AI model configured"
                  : t.offlineReason === "quota"
                    ? "free AI quota used up for now"
                    : "AI unavailable"}
                ) · {(t.latencyMs / 1000).toFixed(1)}s · $0
              </>
            )}
          </p>
          <ol className="grid gap-1">
            {t.steps.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="tabular-nums">{i + 1}.</span>
                <span className={s.ok ? "" : "text-destructive"}>
                  <span className="font-mono">{s.tool}</span> · {s.summary}{" "}
                  <span className="opacity-70">({s.ms} ms)</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
            Grounding check: {t.grounding.citedIds.length} fragrance
            {t.grounding.citedIds.length === 1 ? "" : "s"} cited, all returned
            by a tool.
            {removed > 0 &&
              ` Removed ${removed} unverified item${removed === 1 ? "" : "s"}.`}
          </p>
        </div>
      )}
    </div>
  );
}
