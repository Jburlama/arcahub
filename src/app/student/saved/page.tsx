"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ApplyDialog } from "@/components/apply-dialog";
import { ProjectSummary } from "@/components/project-row";
import { useStudent } from "@/components/use-student";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { ClickableCard } from "@/components/clickable-card";
import { getCompatibility } from "@/lib/compat";
import { projectHref } from "@/lib/routes";
import { actions, useAppState } from "@/lib/store";
import type { Project } from "@/lib/types";

export default function SavedPage() {
  const student = useStudent();
  const { projects, interactions } = useAppState();
  const [target, setTarget] = useState<Project | null>(null);

  if (!student) return null;
  const saved = interactions
    .filter((i) => i.studentId === student.id && i.type === "saved")
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((i) => projects.find((p) => p.id === i.projectId))
    .filter((p): p is Project => !!p);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Salvos</h1>
      {saved.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nada guardado ainda. Use o botão de marcador na tela Descobrir.
        </p>
      )}
      {saved.map((p) => (
        <ClickableCard key={p.id} href={projectHref(p.id)} label={`Ver detalhes: ${p.title}`}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <ProjectSummary project={p} compat={getCompatibility(student, p)} />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => actions.interact(student.id, p.id, "dismissed")}
              >
                Remover
              </Button>
              <Button disabled={p.status === "closed"} onClick={() => setTarget(p)}>
                Candidatar-se
              </Button>
            </div>
          </CardContent>
        </ClickableCard>
      ))}

      <ApplyDialog
        project={target}
        compat={target ? getCompatibility(student, target) : null}
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        onConfirm={(message) => {
          if (target) {
            actions.apply(student.id, target.id, message);
            toast.success("Candidatura enviada");
          }
          setTarget(null);
        }}
      />
    </div>
  );
}
