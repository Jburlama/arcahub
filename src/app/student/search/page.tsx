"use client";

import { useMemo, useState } from "react";
import { Building2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { ApplyDialog } from "@/components/apply-dialog";
import { ProjectDetail } from "@/components/project-detail";
import { Avatar } from "@/components/brand";
import { ProjectFace } from "@/components/swipe-card";
import { StatusBadge } from "@/components/status-badge";
import { useStudent } from "@/components/use-student";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCompatibility, norm, rankScore } from "@/lib/compat";
import { areaStyle } from "@/lib/format";
import { actions, useAppState } from "@/lib/store";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

const list = "mt-3 flex flex-col gap-6";

const cardShell =
  "relative h-[34rem] w-full overflow-hidden rounded-[32px] border border-slate-200/90 bg-card shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)] dark:border-slate-800 dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]";

type Institution = {
  name: string;
  kinds: Set<"professor" | "empresa">;
  publishers: string[];
  open: number;
  total: number;
};

export default function SearchPage() {
  const student = useStudent();
  const { projects, publishers, applications, interactions } = useAppState();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<string>("projects");
  const [institution, setInstitution] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const q = norm(query);

  const projectResults = useMemo(() => {
    if (!student) return [];
    const orgOf = (publisherId: string) =>
      publishers.find((p) => p.id === publisherId)?.organization ?? "";
    return projects
      .filter((p) => !institution || orgOf(p.publisherId) === institution)
      .filter((p) => {
        if (!q) return true;
        const haystack = norm(
          [
            p.title,
            p.description,
            p.area,
            p.city,
            p.uf,
            p.remote ? "remoto" : "",
            orgOf(p.publisherId),
            publishers.find((x) => x.id === p.publisherId)?.name ?? "",
            ...p.requirements,
          ].join(" "),
        );
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "open" ? -1 : 1;
        return rankScore(student, b) - rankScore(student, a);
      });
  }, [projects, publishers, q, institution, student]);

  const institutionResults = useMemo(() => {
    const map = new Map<string, Institution>();
    for (const pub of publishers) {
      const key = pub.organization;
      const inst =
        map.get(key) ??
        { name: key, kinds: new Set(), publishers: [], open: 0, total: 0 };
      inst.kinds.add(pub.kind);
      inst.publishers.push(pub.name);
      for (const p of projects.filter((x) => x.publisherId === pub.id)) {
        inst.total += 1;
        if (p.status === "open") inst.open += 1;
      }
      map.set(key, inst);
    }
    return [...map.values()]
      .filter((i) => !q || norm(`${i.name} ${i.publishers.join(" ")}`).includes(q))
      .sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));
  }, [publishers, projects, q]);

  if (!student) return null;

  const mine = interactions.filter((i) => i.studentId === student.id);
  const appOf = (id: string) =>
    applications.find((a) => a.studentId === student.id && a.projectId === id);
  const isSaved = (id: string) => mine.some((i) => i.projectId === id && i.type === "saved");

  const detail: Project | null = projects.find((p) => p.id === detailId) ?? null;
  const applying: Project | null = projects.find((p) => p.id === applyingId) ?? null;
  const detailApp = detail ? appOf(detail.id) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Buscar</h1>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busque por título, área, requisito, cidade ou instituição"
          aria-label="Buscar vagas e instituições"
          className="h-11 rounded-2xl pl-10"
        />
      </div>

      {institution && (
        <button
          type="button"
          onClick={() => setInstitution(null)}
          className="flex w-fit items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
        >
          <Building2 className="size-3" /> {institution} <X className="size-3" />
          <span className="sr-only">Remover filtro de instituição</span>
        </button>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList className="h-10 w-full rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/80">
          <TabsTrigger value="projects">Vagas ({projectResults.length})</TabsTrigger>
          <TabsTrigger value="institutions">
            Instituições ({institutionResults.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className={list}>
          {projectResults.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma vaga encontrada.</p>
          )}
          {projectResults.map((p) => {
            const app = appOf(p.id);
            return (
              <div key={p.id} className={cardShell}>
                <ProjectFace
                  project={p}
                  compat={getCompatibility(student, p)}
                  onOpenDetail={() => setDetailId(p.id)}
                  badge={
                    app ? (
                      <StatusBadge status={app.status} />
                    ) : isSaved(p.id) ? (
                      <Badge variant="secondary">Salvo</Badge>
                    ) : p.status === "closed" ? (
                      <Badge variant="outline" className="bg-slate-950/50 text-white">
                        Vagas encerradas
                      </Badge>
                    ) : undefined
                  }
                />
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="institutions" className={list}>
          {institutionResults.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma instituição encontrada.</p>
          )}
          {institutionResults.map((i) => {
            const style = areaStyle(i.name);
            return (
              <div key={i.name} className={cn(cardShell, "flex h-auto flex-col")}>
                <div
                  className={cn(
                    "relative flex h-36 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br",
                    style.gradient,
                  )}
                >
                  <span aria-hidden className="absolute -right-3 -bottom-8 text-[9rem] leading-none opacity-25 select-none">
                    🏛️
                  </span>
                  <Avatar name={i.name} className="relative size-20 rounded-3xl" />
                </div>
                <div className="relative z-10 -mt-4 flex flex-col gap-3 rounded-t-[28px] border-t border-slate-100 bg-card p-4 sm:p-5 dark:border-slate-800">
                  <div>
                    <h3 className="text-lg leading-snug font-extrabold tracking-tight">{i.name}</h3>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {[...i.kinds].map((k) => (
                        <Badge key={k} variant="secondary">
                          {k === "professor" ? "Professor" : "Empresa"}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {i.publishers.join(", ")}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {i.open} {i.open === 1 ? "vaga aberta" : "vagas abertas"}
                    {i.total > i.open && ` · ${i.total} no total`}
                  </p>
                  <Button
                    className="h-10 w-full rounded-xl"
                    disabled={i.total === 0}
                    onClick={() => {
                      setInstitution(i.name);
                      setQuery("");
                      setTab("projects");
                    }}
                  >
                    Ver vagas
                  </Button>
                </div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetailId(null)}>
        <DialogContent className="max-h-[88vh] gap-3 overflow-y-auto rounded-3xl sm:max-w-md">
          <DialogTitle className="sr-only">{detail?.title}</DialogTitle>
          <DialogDescription className="sr-only">Detalhes e requisitos da vaga</DialogDescription>
          {detail && <ProjectDetail project={detail} compat={getCompatibility(student, detail)} />}
          <DialogFooter>
            {detailApp ? (
              <StatusBadge status={detailApp.status} />
            ) : (
              <>
                {detail && !isSaved(detail.id) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      actions.interact(student.id, detail.id, "saved");
                      toast("Projeto guardado em Salvos");
                    }}
                  >
                    Guardar
                  </Button>
                )}
                <Button
                  disabled={!detail || detail.status === "closed"}
                  className="bg-emerald-600 text-white hover:bg-emerald-500"
                  onClick={() => {
                    setApplyingId(detail?.id ?? null);
                    setDetailId(null);
                  }}
                >
                  {detail?.status === "closed" ? "Vagas encerradas" : "Candidatar-me"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ApplyDialog
        project={applying}
        compat={applying ? getCompatibility(student, applying) : null}
        open={!!applying}
        onOpenChange={(o) => !o && setApplyingId(null)}
        onConfirm={(message) => {
          if (applying) {
            actions.apply(student.id, applying.id, message);
            toast.success("Candidatura enviada");
          }
          setApplyingId(null);
        }}
      />
    </div>
  );
}
