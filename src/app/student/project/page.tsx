"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, Heart } from "lucide-react";
import { toast } from "sonner";
import { ApplyDialog } from "@/components/apply-dialog";
import { BackButton } from "@/components/back-button";
import { ProjectDetail } from "@/components/project-detail";
import { StatusBadge } from "@/components/status-badge";
import { useStudent } from "@/components/use-student";
import { Button } from "@/components/ui/button";
import { getCompatibility } from "@/lib/compat";
import { institutionHref } from "@/lib/routes";
import { actions, useAppState } from "@/lib/store";

const panel =
  "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]";

function ProjectPageContent() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const student = useStudent();
  const { projects, applications, interactions } = useAppState();
  const [applying, setApplying] = useState(false);

  if (!student) return null;
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className={panel}>
        <p className="font-bold">Vaga não encontrada</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Ela pode ter sido removida pelo publicador.
        </p>
        <Link href="/student/search" className="mt-3 inline-block text-sm font-semibold text-sky-500">
          Buscar outras vagas
        </Link>
      </div>
    );
  }

  const compat = getCompatibility(student, project);
  const app = applications.find((a) => a.studentId === student.id && a.projectId === project.id);
  const saved = interactions.some(
    (i) => i.studentId === student.id && i.projectId === project.id && i.type === "saved",
  );

  return (
    <div className={`${panel} flex flex-col gap-4`}>
      <ProjectDetail
        project={project}
        compat={compat}
        onViewPublisher={() => router.push(institutionHref(project.publisherId))}
      />

      {app ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/40">
          <span className="text-sm font-semibold">Status da sua candidatura</span>
          <StatusBadge status={app.status} />
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            variant="outline"
            className="h-11 rounded-2xl"
            disabled={saved}
            onClick={() => {
              actions.interact(student.id, project.id, "saved");
              toast("Projeto guardado em Salvos");
            }}
          >
            <Bookmark /> {saved ? "Salvo" : "Guardar"}
          </Button>
          <Button
            className="h-11 rounded-2xl bg-emerald-600 font-extrabold text-white hover:bg-emerald-500"
            disabled={project.status === "closed"}
            onClick={() => setApplying(true)}
          >
            <Heart /> {project.status === "closed" ? "Vagas encerradas" : "Candidatar-me"}
          </Button>
        </div>
      )}

      <ApplyDialog
        project={project}
        compat={compat}
        open={applying}
        onOpenChange={setApplying}
        onConfirm={(message) => {
          actions.apply(student.id, project.id, message);
          setApplying(false);
          toast.success("Candidatura enviada");
        }}
      />
    </div>
  );
}

export default function ProjectPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <BackButton fallback="/student" />
      <Suspense fallback={null}>
        <ProjectPageContent />
      </Suspense>
    </div>
  );
}
