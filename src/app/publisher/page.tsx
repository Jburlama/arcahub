"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { CandidatesSheet } from "@/components/candidates-sheet";
import { NewProjectDialog } from "@/components/new-project-dialog";
import { ProjectSummary } from "@/components/project-row";
import { usePublisher } from "@/components/use-student";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { actions, useAppState } from "@/lib/store";
import type { Project } from "@/lib/types";

export default function PublisherPage() {
  const publisher = usePublisher();
  const { projects, applications } = useAppState();
  const [creating, setCreating] = useState(false);
  const [viewingId, setViewingId] = useState<string | null>(null);

  if (!publisher) return null;
  const mine = projects
    .filter((p) => p.publisherId === publisher.id)
    .sort((a, b) => b.createdAt - a.createdAt);
  const viewing: Project | null = mine.find((p) => p.id === viewingId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Meus projetos</h1>
        <Button onClick={() => setCreating(true)}>
          <Plus /> Novo projeto
        </Button>
      </div>

      {mine.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Você ainda não publicou nenhum projeto.
        </p>
      )}

      {mine.map((p) => {
        const apps = applications.filter((a) => a.projectId === p.id);
        const pending = apps.filter((a) => a.status === "pending").length;
        const approved = apps.filter((a) => a.status === "approved").length;
        return (
          <Card key={p.id} className="rounded-3xl">
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-2">
                <ProjectSummary project={p} />
                <p className="text-xs text-muted-foreground">
                  {apps.length} candidaturas · {pending} pendentes · {approved} aprovadas
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setViewingId(p.id)}>
                  Candidatos
                </Button>
                <Button
                  variant="secondary"
                  disabled={p.status === "closed"}
                  onClick={() => {
                    actions.closeProject(p.id);
                    toast("Vagas encerradas");
                  }}
                >
                  Encerrar vagas
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <NewProjectDialog publisherId={publisher.id} open={creating} onOpenChange={setCreating} />
      <CandidatesSheet project={viewing} onClose={() => setViewingId(null)} />
    </div>
  );
}
