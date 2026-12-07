import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Check } from "lucide-react";
import { BottleStage } from "@/components/fragrance/bottle-stage";
import { showcaseShelf } from "@/lib/catalog/showcase";

/** Split screen: the form, and a preview of real catalog bottles with what Sillage does for them. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const shelf = await showcaseShelf(6);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Link href="/" className="self-start rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Logo />
        </Link>
        <main className="flex flex-1 items-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-xs text-muted-foreground">
          <Link href="/privacy" className="hover:underline">
            How your data is handled
          </Link>
          <span className="mx-2">·</span>
          <Link href="/how-it-works" className="hover:underline">
            How it works
          </Link>
        </p>
      </div>
      <aside aria-hidden="true" className="relative hidden flex-col justify-center gap-10 overflow-hidden bg-sidebar p-12 lg:flex xl:p-16">
        <div className="grid grid-cols-3 gap-x-3 gap-y-5">
          {shelf.map((f) => (
            <div key={f.id}>
              <BottleStage name={f.name} accords={f.accords} className="shadow-[var(--shadow-card)]" />
              <p className="mt-2 truncate text-xs text-muted-foreground">{f.brand}</p>
              <p className="truncate text-sm font-medium">{f.name}</p>
            </div>
          ))}
        </div>
        <div className="max-w-md">
          <p className="font-heading text-[2.25rem] leading-tight">Your shelf, understood.</p>
          <ul className="mt-5 grid gap-2.5 text-[15px] text-muted-foreground">
            {["A pick from your own bottles for today", "What your next bottle would add, or repeat", "Recommendations that say why they fit"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
