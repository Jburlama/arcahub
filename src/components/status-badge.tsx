import { Badge } from "@/components/ui/badge";
import type { ApplicationStatus } from "@/lib/types";

const MAP: Record<ApplicationStatus, { label: string; variant: "secondary" | "default" | "destructive" }> = {
  pending: { label: "Em análise", variant: "secondary" },
  approved: { label: "Aprovada", variant: "default" },
  rejected: { label: "Recusada", variant: "destructive" },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const { label, variant } = MAP[status];
  return <Badge variant={variant}>{label}</Badge>;
}
