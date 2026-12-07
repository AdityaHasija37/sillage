import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Discover } from "@/components/discover/discover";
import { getPreferences, listCollection } from "@/lib/collection/service";
import { MODES, type Mode } from "@/lib/recommendation/engine";
import { SEASONS, type Season } from "@/lib/domain/fragrance";

export const metadata: Metadata = { title: "Discover" };

export default async function DiscoverPage({ searchParams }: PageProps<"/app/discover">) {
  const [owned, prefs, params] = await Promise.all([listCollection(), getPreferences(), searchParams]);
  const mode = (MODES as readonly string[]).includes(String(params.mode)) ? (params.mode as Mode) : "similar";
  const season = (SEASONS as readonly string[]).includes(String(params.season)) ? (params.season as Season) : "";
  const daypart = params.daypart === "day" || params.daypart === "night" ? params.daypart : "";
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Discover"
        description={`Picks ranked against your ${owned.length} bottle${owned.length === 1 ? "" : "s"} and preferences. Every one says why it fits, and what's uncertain.`}
        actions={
          <Link href="/app/wishlist#search" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium shadow-[var(--shadow-card)] hover:bg-muted">
            <Search className="size-4" aria-hidden="true" /> Know the bottle? Search it
          </Link>
        }
      />
      <Discover defaultBudget={prefs.budgetMax} ownedCount={owned.length} initialMode={mode} defaultIncludeAlternatives={prefs.includeAlternatives} initialSeason={season} initialDaypart={daypart} />
    </div>
  );
}
