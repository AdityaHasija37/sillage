"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV } from "./nav-items";

export { NAV };

function isActive(pathname: string, href: string, exact?: boolean) {
  if (href === "/app") return pathname === "/app" || pathname.startsWith("/app/score") || pathname.startsWith("/app/collection") || pathname.startsWith("/app/add");
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop: the app's tabs as a vertical list in the sidebar, with the main action above them. */
export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="grid gap-5">
      <Link
        href="/app/add"
        className="flex h-10 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-ink-foreground transition-colors hover:bg-[color-mix(in_oklch,var(--ink),white_14%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <Plus className="size-4" aria-hidden="true" />
        Add a bottle
      </Link>
      <ul className="grid gap-0.5">
        {NAV.map(({ href, label, icon: Icon, ...rest }) => {
          const active = isActive(pathname, href, "exact" in rest ? rest.exact : false);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "bg-card font-medium text-foreground shadow-[var(--shadow-card)] ring-1 ring-border" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                )}
              >
                <Icon className={cn("size-[18px]", active ? "text-primary" : "")} aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phones and tablets: the five main destinations in a bottom tab bar. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {NAV.slice(0, 5).map(({ href, label, icon: Icon, ...rest }) => {
          const active = isActive(pathname, href, "exact" in rest ? rest.exact : false);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium focus-visible:bg-muted focus-visible:outline-none", active ? "text-primary" : "text-muted-foreground")}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-accent")}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
