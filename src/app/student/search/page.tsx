"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Search, X } from "lucide-react";
import { Avatar } from "@/components/brand";
import { ProjectFace } from "@/components/swipe-card";
import { StatusBadge } from "@/components/status-badge";
import { useStudent } from "@/components/use-student";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCompatibility, norm, rankScore } from "@/lib/compat";
import { areaStyle } from "@/lib/format";
import { institutionHref, projectHref } from "@/lib/routes";
import { useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PUBLISHER_KIND_LABEL, type PublisherKind } from "@/lib/types";

const list = "mt-3 flex flex-col gap-6";

const cardShell =
  "relative h-[34rem] w-full overflow-hidden rounded-[32px] border border-slate-200/90 bg-card shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)] dark:border-slate-800 dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]";

type Institution = {
  id: string;
  name: string;
  publisherName: string;
  kind: PublisherKind;
  place: string;
  about: string;
  open: number;
  total: number;
};

export default function SearchPage() {
  const student = useStudent();
  const router = useRouter();
  const { projects, publishers, applications, interactions } = useAppState();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<string>("projects");
  const [institution, setInstitution] = useState<string | null>(null);

  const q = norm(query);

  const projectResults = useMemo(() => {
    if (!student) return [];
    const orgOf = (publisherId: string) =>
      publishers.find((p) => p.id === publisherId)?.organization ?? "";
    return projects
      .filter((p) => !institution || p.publisherId === institution)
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
    const all: Institution[] = publishers.map((pub) => {
      const own = projects.filter((x) => x.publisherId === pub.id);
      return {
        id: pub.id,
        name: pub.organization,
        publisherName: pub.name,
        kind: pub.kind,
        place: [pub.city, pub.uf].filter(Boolean).join("/"),
        about: pub.about ?? "",
        open: own.filter((x) => x.status === "open").length,
        total: own.length,
      };
    });
    return all
      .filter(
        (i) =>
          !q || norm(`${i.name} ${i.publisherName} ${i.place} ${i.about}`).includes(q),
      )
      .sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));
  }, [publishers, projects, q]);

  if (!student) return null;

  const mine = interactions.filter((i) => i.studentId === student.id);
  const appOf = (id: string) =>
    applications.find((a) => a.studentId === student.id && a.projectId === id);
  const isSaved = (id: string) => mine.some((i) => i.projectId === id && i.type === "saved");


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
          <Building2 className="size-3" />{" "}
          {publishers.find((p) => p.id === institution)?.organization ?? "Instituição"}{" "}
          <X className="size-3" />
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
              <Link
                key={p.id}
                href={projectHref(p.id)}
                aria-label={`Ver detalhes: ${p.title}`}
                className={cn(cardShell, "block transition-transform hover:-translate-y-0.5")}
              >
                <ProjectFace
                  project={p}
                  compat={getCompatibility(student, p)}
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
              </Link>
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
              <div key={i.id} className={cn(cardShell, "flex h-auto flex-col")}>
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
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        {i.kind && PUBLISHER_KIND_LABEL[i.kind]}
                      </Badge>
                      {i.place && (
                        <span className="text-xs text-muted-foreground">{i.place}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {i.publisherName}
                  </p>
                  {i.about && (
                    <p className="line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {i.about}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {i.open} {i.open === 1 ? "vaga aberta" : "vagas abertas"}
                    {i.total > i.open && ` · ${i.total} no total`}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      className="h-10 rounded-xl"
                      onClick={() => router.push(institutionHref(i.id))}
                    >
                      Ver perfil
                    </Button>
                    <Button
                      className="h-10 rounded-xl"
                      disabled={i.total === 0}
                      onClick={() => {
                        setInstitution(i.id);
                        setQuery("");
                        setTab("projects");
                      }}
                    >
                      Ver vagas
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>

    </div>
  );
}
