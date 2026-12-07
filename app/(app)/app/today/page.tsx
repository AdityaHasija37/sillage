import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { DailySelector } from "@/components/intelligence/daily-selector";
import { listCollection } from "@/lib/collection/service";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const owned = await listCollection();
  const now = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return (
    <div className="grid gap-8">
      <PageHeader eyebrow={now} title="What to wear today" description="Tell Sillage about your day and it picks from the bottles you already own." />
      <DailySelector owned={owned.map((o) => ({ id: o.fragrance.id, brand: o.fragrance.brand, name: o.fragrance.name, accords: o.fragrance.accords }))} />
    </div>
  );
}
