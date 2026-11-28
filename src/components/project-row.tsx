"use client";

import { MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Compatibility } from "@/lib/compat";
import { useAppState } from "@/lib/store";
import type { Project } from "@/lib/types";
import { CompatBadge } from "./compat-badge";

export function ProjectSummary({
  project,
  compat,
}: {
  project: Project;
  compat?: Compatibility;
}) {
  const { publishers } = useAppState();
  const publisher = publishers.find((p) => p.id === project.publisherId);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{project.area}</Badge>
        {compat && <CompatBadge percent={compat.percent} />}
        {project.status === "closed" && <Badge variant="outline">Vagas encerradas</Badge>}
      </div>
      <h3 className="font-semibold">{project.title}</h3>
      <p className="text-sm text-muted-foreground">{publisher?.name}</p>
      <div className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="size-3" />
          {project.remote ? "Remoto" : `${project.city}/${project.uf}`}
        </span>
        <span className="flex items-center gap-1">
          <Users className="size-3" />
          {project.slots} {project.slots === 1 ? "vaga" : "vagas"}
        </span>
      </div>
    </div>
  );
}
