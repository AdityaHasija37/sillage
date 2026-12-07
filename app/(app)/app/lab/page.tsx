import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ScentLab } from "@/components/intelligence/scent-lab";
import { getUser } from "@/lib/auth/session";
import { listCollection } from "@/lib/collection/service";
import { listExperiments, suggestedPairs } from "@/lib/intelligence/service";

export const metadata: Metadata = { title: "Scent Lab" };

export default async function LabPage() {
  const [owned, experiments, user, suggestions] = await Promise.all([
    listCollection(),
    listExperiments().catch(() => []),
    getUser(),
    suggestedPairs().catch(() => []),
  ]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <PageHeader
        eyebrow={
          user?.isDemo ? "Scent Lab · sample experiments included" : "Scent Lab"
        }
        title="Layer two bottles"
        description="Pick two fragrances you own and see how they might wear together. Then try it and log what really happened; your results shape future predictions."
      />
      <ScentLab
        owned={owned.map((o) => ({
          id: o.fragrance.id,
          brand: o.fragrance.brand,
          name: o.fragrance.name,
          accords: o.fragrance.accords,
        }))}
        initialExperiments={experiments}
        suggestions={suggestions}
      />
    </div>
  );
}
