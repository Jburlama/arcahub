"use client";

import { ProjectSummary } from "@/components/project-row";
import { StatusBadge } from "@/components/status-badge";
import { useStudent } from "@/components/use-student";
import { Card, CardContent } from "@/components/ui/card";
import { getCompatibility } from "@/lib/compat";
import { ProgressCard } from "@/components/progress-card";
import { getProgress } from "@/lib/gamification";
import { useAppState } from "@/lib/store";

export default function ApplicationsPage() {
  const student = useStudent();
  const { projects, applications, interactions } = useAppState();
  if (!student) return null;

  const mine = applications
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Minhas candidaturas</h1>
      <ProgressCard progress={getProgress(student, { applications, interactions, projects })} />
      {mine.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Você ainda não se candidatou a nenhum projeto.
        </p>
      )}
      {mine.map((a) => {
        const project = projects.find((p) => p.id === a.projectId);
        if (!project) return null;
        return (
          <Card key={a.id} className="rounded-3xl">
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <ProjectSummary project={project} compat={getCompatibility(student, project)} />
                <StatusBadge status={a.status} />
              </div>
              {a.message && (
                <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                  “{a.message}”
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
