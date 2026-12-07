"use client";

import Link from "next/link";
import { ChevronsUpDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";

function initials(label: string) {
  const parts = label.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "S") + (parts[1]?.[0] ?? "")).toUpperCase();
}

/**
 * Account menu. `variant="sidebar"` is a full-width row with avatar, name and caption for the
 * desktop sidebar; `variant="compact"` is just the avatar, for the phone top bar.
 */
export function AccountMenu({ label, caption, variant = "compact" }: { label: string; caption?: string; variant?: "sidebar" | "compact" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account: ${label}`}
        className={cn(
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          variant === "sidebar" ? "flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-foreground/[0.04]" : "rounded-full",
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-accent-foreground">{initials(label)}</span>
        {variant === "sidebar" && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{label}</span>
              {caption && <span className="block truncate text-xs text-muted-foreground">{caption}</span>}
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden="true" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={variant === "sidebar" ? "start" : "end"} side={variant === "sidebar" ? "top" : "bottom"} className="w-52">
        <DropdownMenuItem render={<Link href="/app/collection" />}>Manage collection</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/app/add" />}>Add a bottle</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/app/wishlist" />}>Wishlist</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/app/preferences" />}>Preferences</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/how-it-works" />}>How Sillage works</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
