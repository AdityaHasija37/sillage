import type { Metadata } from "next";
import { z } from "zod";
import { ScorePanel } from "@/components/intelligence/score-panel";
import { ScoreSimulator } from "@/components/intelligence/score-simulator";
import { getUser } from "@/lib/auth/session";
import { listWishlist } from "@/lib/collection/service";
import { getCollectionScore } from "@/lib/intelligence/service";

export const metadata: Metadata = { title: "Collection score" };

export default async function ScorePage({ searchParams }: PageProps<"/app/score">) {
  const [user, params, wishlist] = await Promise.all([getUser(), searchParams, listWishlist()]);
  const score = await getCollectionScore(user?.isDemo ?? false);
  const candidate = z.string().uuid().safeParse(params.candidate).success ? String(params.candidate) : null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header>
        <p className="label mb-1.5">Collection score</p>
        <h1 className="text-[2rem] leading-[1.1] sm:text-[2.5rem]">What would a new bottle change?</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">Preview any fragrance against your shelf before you buy it. You&apos;ll see whether it fills a gap or just repeats something you already own.</p>
      </header>
      <ScoreSimulator wishlist={wishlist.map((w) => ({ id: w.fragrance.id, brand: w.fragrance.brand, name: w.fragrance.name, accords: w.fragrance.accords.map((a) => a.name) }))} initialCandidateId={candidate} />
      <ScorePanel score={score} />
    </div>
  );
}
