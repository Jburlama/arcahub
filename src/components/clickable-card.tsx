"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A card that navigates when clicked anywhere. Buttons and links inside keep
 * their own behavior: clicks on them do not trigger the navigation.
 */
export function ClickableCard({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <Card
      role="link"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
        router.push(href);
      }}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && e.key === "Enter") router.push(href);
      }}
      className={cn(
        "cursor-pointer rounded-3xl transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      {children}
    </Card>
  );
}
