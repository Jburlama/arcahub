import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Students only see compatibility when it is at least this high. */
export const MIN_VISIBLE_COMPAT = 50;

export function CompatBadge({
  percent,
  force = false,
  className,
}: {
  percent: number;
  /** Show regardless of the percentage (used in the publisher's view). */
  force?: boolean;
  className?: string;
}) {
  if (!force && percent < MIN_VISIBLE_COMPAT) return null;
  const tone =
    percent >= 80
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
      : percent >= 40
        ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
        : "bg-rose-500/15 text-rose-700 dark:text-rose-400";
  return (
    <Badge variant="ghost" className={cn("h-6 px-2.5 text-xs font-semibold", tone, className)}>
      {percent}% compatível
    </Badge>
  );
}
