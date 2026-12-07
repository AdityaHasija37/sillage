import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { WishlistList } from "@/components/fragrance/wishlist-list";
import { WishlistSearch } from "@/components/fragrance/wishlist-search";
import { listCollection, listWishlist } from "@/lib/collection/service";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const [items, owned] = await Promise.all([listWishlist(), listCollection()]);
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-[2rem] leading-[1.1] sm:text-[2.5rem]">Wishlist</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">Fragrances you&apos;re considering. Compare prices for the exact bottle, or move one to your collection when you buy it.</p>
      </header>
      <WishlistSearch ownedIds={owned.map((o) => o.fragrance.id)} savedIds={items.map((i) => i.fragrance.id)} />
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/50 p-10 text-center">
          <p className="section-title">Nothing saved yet</p>
          <p className="mt-2 text-sm text-muted-foreground">Search above if you know the bottle, or get suggestions from Discover or the advisor.</p>
          <ButtonLink href="/app/discover" className="mt-4">
            Get suggestions
          </ButtonLink>
        </div>
      ) : (
        <WishlistList
          rows={items.map((i) => ({
            id: i.id,
            fragranceId: i.fragrance.id,
            brand: i.fragrance.brand,
            name: i.fragrance.name,
            family: i.fragrance.family,
            accords: i.fragrance.accords,
            rating: i.fragrance.community?.rating ?? null,
            votes: i.fragrance.community?.votes ?? 0,
            priceBand: i.fragrance.priceBand,
          }))}
        />
      )}
    </div>
  );
}
