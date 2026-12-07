import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export const GITHUB_URL = "https://github.com/AdityaHasija37/sillage";

const NAV = [
  { href: "/#features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/evals", label: "Evals" },
  { href: GITHUB_URL, label: "GitHub" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Logo />
        </Link>
        <nav aria-label="Site" className="flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/login"
            className="ml-1 rounded-full px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-ink-foreground hover:bg-[color-mix(in_oklch,var(--ink),white_14%)]"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            A collection companion for people who own more bottles than they can
            remember. Built by{" "}
            <span className="text-foreground">Aditya Hasija</span>, product
            manager.
          </p>
        </div>
        <nav aria-label="Product" className="grid content-start gap-2 text-sm">
          <p className="mb-1 font-medium">Product</p>
          <Link
            href="/how-it-works"
            className="text-muted-foreground hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="/how-it-works#advisor"
            className="text-muted-foreground hover:text-foreground"
          >
            The advisor agent
          </Link>
          <Link
            href="/evals"
            className="text-muted-foreground hover:text-foreground"
          >
            Evals
          </Link>
          <Link
            href="/privacy"
            className="text-muted-foreground hover:text-foreground"
          >
            Privacy
          </Link>
        </nav>
        <nav aria-label="Project" className="grid content-start gap-2 text-sm">
          <p className="mb-1 font-medium">Project</p>
          <a
            href={`${GITHUB_URL}/blob/main/docs/product/CASE-STUDY.md`}
            className="text-muted-foreground hover:text-foreground"
          >
            Case study
          </a>
          <a
            href={`${GITHUB_URL}/blob/main/docs/DECISIONS.md`}
            className="text-muted-foreground hover:text-foreground"
          >
            Decision register
          </a>
          <a
            href={GITHUB_URL}
            className="text-muted-foreground hover:text-foreground"
          >
            Source on GitHub
          </a>
        </nav>
        <p className="text-xs leading-relaxed text-muted-foreground md:col-span-3">
          Fragrance data: notes, accords and community votes from Fragrantica
          via the open{" "}
          <a
            href="https://codeberg.org/decant/pages"
            className="underline underline-offset-2"
          >
            Decant dataset
          </a>
          , and product listings from{" "}
          <a
            href="https://world.openbeautyfacts.org"
            className="underline underline-offset-2"
          >
            Open Beauty Facts
          </a>{" "}
          (ODbL). Not affiliated with Fragrantica or any retailer; no affiliate
          links.
        </p>
      </div>
    </footer>
  );
}
