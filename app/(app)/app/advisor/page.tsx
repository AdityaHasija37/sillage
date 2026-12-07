import type { Metadata } from "next";
import Link from "next/link";
import { AdvisorPanel } from "@/components/advisor/advisor-panel";
import { requireUser } from "@/lib/auth/session";
import { getPreferences, listCollection } from "@/lib/collection/service";
import { buildProfile } from "@/lib/domain/profile";

export const metadata: Metadata = { title: "Advisor" };

export default async function AdvisorPage() {
  const [user, owned, prefs] = await Promise.all([
    requireUser(),
    listCollection(),
    getPreferences(),
  ]);
  const profile = buildProfile(owned);
  const signature = profile.topAccords.slice(0, 2).map((a) => a.name);
  const facts = [
    `${owned.length} bottle${owned.length === 1 ? "" : "s"}`,
    signature.length ? `leans ${signature.join(" and ")}` : null,
    prefs.budgetMax ? `budget up to $${prefs.budgetMax}` : null,
    prefs.dislikedNotes.length
      ? `avoids ${prefs.dislikedNotes.slice(0, 2).join(", ")}`
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
      <header>
        <h1 className="text-[2rem] leading-[1.1] sm:text-[2.5rem]">Advisor</h1>
        <p className="mt-1.5 text-[15px] text-muted-foreground">
          Ask anything about your shelf or your next bottle.
        </p>
      </header>
      <section
        aria-label="Conversation"
        className="flex h-[calc(100dvh-18rem)] min-h-[26rem] flex-col overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-card)] lg:h-[calc(100dvh-15rem)] lg:min-h-[32rem]"
      >
        <AdvisorPanel
          storageKey={`sillage:advisor:${user.id}`}
          context={
            <p className="text-sm text-muted-foreground">
              It knows your shelf: {facts.join(" · ")}.{" "}
              <Link
                href="/app/preferences"
                className="font-medium text-primary hover:underline"
              >
                Edit
              </Link>
            </p>
          }
        />
      </section>
      <p className="-mt-2 hidden text-center text-xs text-muted-foreground sm:block">
        Answers draw on Sillage&apos;s catalog and your shelf. Nothing is saved
        without your OK.
      </p>
    </div>
  );
}
