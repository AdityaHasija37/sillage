import { cn } from "@/lib/utils";

/**
 * The one page header every app screen uses: a serif title, an optional one-line description and
 * actions on the right. Keeps titles the same size and position on every tab.
 */
export function PageHeader({ title, description, actions, eyebrow, className }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="label mb-1.5">{eyebrow}</p>}
        <h1 className="text-[2rem] leading-[1.1] sm:text-[2.5rem]">{title}</h1>
        {description && <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
