import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AccountMenu } from "@/components/app/account-menu";
import { BottomNav, SidebarNav } from "@/components/app/nav";
import { requireUser } from "@/lib/auth/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const name = user.isDemo ? "Sample visitor" : user.displayName || user.email || "Account";
  const caption = user.isDemo ? "Sample shelf" : user.displayName ? (user.email ?? undefined) : undefined;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2">
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-sidebar px-4 py-5 lg:flex">
        <Link href="/app" className="mb-7 rounded-sm px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Logo />
        </Link>
        <SidebarNav />
        <div className="mt-auto grid gap-3">
          {user.isDemo && <DemoNote />}
          <AccountMenu variant="sidebar" label={name} caption={caption} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Phone and tablet top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur lg:hidden">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <Link href="/app" className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <Logo />
            </Link>
            <AccountMenu label={name} />
          </div>
          {user.isDemo && (
            <p className="border-t border-border bg-accent/60 px-4 py-1.5 text-center text-xs text-accent-foreground">
              Sample shelf, deletes itself in 24 hours.{" "}
              <Link href="/register" className="font-medium underline underline-offset-2">
                Start your own
              </Link>
            </p>
          )}
        </header>

        <main id="main" className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16 [&>*]:min-w-0">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

function DemoNote() {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5 text-xs leading-relaxed text-muted-foreground shadow-[var(--shadow-card)]">
      <p className="font-medium text-foreground">You&apos;re on a sample shelf</p>
      <p className="mt-0.5">Change anything. It deletes itself in 24 hours.</p>
      <Link href="/register" className="mt-2 inline-block font-medium text-primary underline-offset-2 hover:underline">
        Start your own shelf
      </Link>
    </div>
  );
}
