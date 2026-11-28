"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Bookmark, Heart, Rotate3d, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { getCompatibility, rankScore } from "@/lib/compat";
import { getProgress, XP } from "@/lib/gamification";
import { actions, useAppState } from "@/lib/store";
import type { Student } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ApplyDialog } from "./apply-dialog";
import { Avatar } from "./brand";
import { LevelBar, ProgressCard } from "./progress-card";
import { ProjectDetail } from "./project-detail";
import { EXIT, ProjectFace, SwipeCard, type ExitDir, type SwipeAction } from "./swipe-card";

const selectClass =
  "h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200";

const panel =
  "rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]";

const actionBase =
  "flex items-center justify-center rounded-full border-2 bg-white shadow-lg transition active:scale-90 dark:bg-slate-800 disabled:pointer-events-none disabled:opacity-40";

function Filters({
  area,
  uf,
  areas,
  ufs,
  onArea,
  onUf,
}: {
  area: string;
  uf: string;
  areas: string[];
  ufs: string[];
  onArea: (v: string) => void;
  onUf: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
      <select
        className={selectClass}
        value={area}
        onChange={(e) => onArea(e.target.value)}
        aria-label="Filtrar por área"
      >
        <option value="">Todas as áreas</option>
        {areas.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <select
        className={selectClass}
        value={uf}
        onChange={(e) => onUf(e.target.value)}
        aria-label="Filtrar por estado"
      >
        <option value="">Todos os estados</option>
        {ufs.map((u) => (
          <option key={u}>{u}</option>
        ))}
      </select>
    </div>
  );
}

export function Discover({ student }: { student: Student }) {
  const router = useRouter();
  const { projects, interactions, applications } = useAppState();
  const [area, setArea] = useState("");
  const [uf, setUf] = useState("");
  const [exitDir, setExitDir] = useState<ExitDir>(EXIT.like);
  const [applying, setApplying] = useState(false);
  const [detail, setDetail] = useState(false);
  const [sent, setSent] = useState(false);
  const [sealsBefore, setSealsBefore] = useState<string[]>([]);

  const areas = useMemo(() => [...new Set(projects.map((p) => p.area))].sort(), [projects]);
  const ufs = useMemo(() => [...new Set(projects.map((p) => p.uf))].sort(), [projects]);

  const deck = useMemo(() => {
    const seen = new Set(
      interactions.filter((i) => i.studentId === student.id).map((i) => i.projectId),
    );
    return projects
      .filter((p) => p.status === "open" && !seen.has(p.id))
      .filter((p) => !area || p.area === area)
      .filter((p) => !uf || p.remote || p.uf === uf)
      .sort((a, b) => rankScore(student, b) - rankScore(student, a));
  }, [projects, interactions, student, area, uf]);

  const top = deck[0];
  const compat = top ? getCompatibility(student, top) : null;

  const mine = interactions.filter((i) => i.studentId === student.id);
  const lastInteraction = [...mine].sort((a, b) => b.createdAt - a.createdAt)[0];
  const lastApplication =
    lastInteraction?.type === "applied"
      ? applications.find(
          (a) => a.studentId === student.id && a.projectId === lastInteraction.projectId,
        )
      : undefined;
  const canUndo = !!lastInteraction && (!lastApplication || lastApplication.status === "pending");
  const savedCount = mine.filter((i) => i.type === "saved").length;
  const appliedCount = applications.filter((a) => a.studentId === student.id).length;

  const progress = getProgress(student, { applications, interactions, projects });
  const unlocked = progress.seals.filter((s) => s.earned && !sealsBefore.includes(s.id));

  function act(action: SwipeAction) {
    if (!top) return;
    setExitDir(EXIT[action]);
    if (action === "like") {
      setApplying(true);
      return;
    }
    actions.interact(student.id, top.id, action === "save" ? "saved" : "dismissed");
    if (action === "save") toast("Projeto guardado em Salvos");
  }

  function confirmApply(message: string) {
    if (!top) return;
    setExitDir(EXIT.like);
    setApplying(false);
    setSealsBefore(progress.seals.filter((s) => s.earned).map((s) => s.id));
    actions.apply(student.id, top.id, message);
    setSent(true);
  }

  function undo() {
    if (!actions.undo(student.id)) toast.error("Não é possível desfazer esta ação");
  }

  const filters = (
    <Filters area={area} uf={uf} areas={areas} ufs={ufs} onArea={setArea} onUf={setUf} />
  );

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      {/* Left: profile and filters (desktop) */}
      <aside className="sticky top-24 hidden flex-col gap-4 lg:col-span-3 lg:flex">
        <div className={cn(panel, "flex flex-col gap-3")}>
          <div className="flex items-center gap-3">
            <Avatar name={student.name} className="size-12" />
            <div className="min-w-0">
              <h3 className="truncate text-sm leading-tight font-extrabold">{student.name}</h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {student.area} · {student.city}/{student.uf}
              </p>
            </div>
          </div>
          {[...student.skills, ...student.interests].length > 0 && (
            <div className="flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
              {[...student.skills, ...student.interests].map((t) => (
                <Badge key={t} variant="secondary">
                  {t}
                </Badge>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900/60">
              <strong className="block text-lg font-black text-emerald-600 dark:text-emerald-400">
                {appliedCount}
              </strong>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                candidaturas
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900/60">
              <strong className="block text-lg font-black text-sky-600 dark:text-sky-400">
                {savedCount}
              </strong>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                salvos
              </span>
            </div>
          </div>
        </div>
        <ProgressCard progress={progress} />
        <div className={cn(panel, "flex flex-col gap-2.5")}>
          <h4 className="text-xs font-black tracking-wider uppercase">Filtros</h4>
          {filters}
        </div>
      </aside>

      {/* Center: deck */}
      <section className="flex flex-col items-center gap-3 lg:col-span-5">
        <div className="flex w-full max-w-[420px] flex-col gap-3 lg:hidden">
          <div className={panel}>
            <LevelBar progress={progress} />
          </div>
          {filters}
        </div>

        <div className="relative h-[34rem] w-full max-w-[420px] lg:max-w-none">
          {!top && (
            <div className="flex h-full flex-col items-center justify-center gap-2 rounded-[32px] border border-dashed border-slate-300 p-6 text-center text-muted-foreground dark:border-slate-700">
              <Rotate3d className="size-8" />
              <p className="font-bold text-foreground">Você viu todos os projetos</p>
              <p className="text-sm">
                Ajuste os filtros, veja os Salvos ou desfaça a última ação.
              </p>
            </div>
          )}
          {deck[1] && (
            <div className="pointer-events-none absolute inset-0 scale-[0.95] overflow-hidden rounded-[32px] border border-slate-200 bg-card opacity-60 dark:border-slate-800">
              <ProjectFace project={deck[1]} compat={getCompatibility(student, deck[1])} />
            </div>
          )}
          <AnimatePresence custom={exitDir}>
            {top && compat && (
              <SwipeCard
                key={top.id}
                project={top}
                compat={compat}
                onSwipe={act}
                onOpen={() => setDetail(true)}
                exitDir={exitDir}
              />
            )}
          </AnimatePresence>
        </div>

        <div className="flex w-full max-w-[420px] items-center justify-between px-2 pt-1 sm:px-6 lg:max-w-none">
          <button
            type="button"
            title="Desfazer"
            disabled={!canUndo}
            onClick={undo}
            className="flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-amber-500 shadow-sm transition active:scale-90 disabled:pointer-events-none disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
          >
            <Undo2 className="size-4" />
            <span className="sr-only">Desfazer</span>
          </button>
          <button
            type="button"
            title="Pular"
            disabled={!top}
            onClick={() => act("dislike")}
            className={cn(actionBase, "size-14 border-rose-500/80 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10")}
          >
            <X className="size-6" />
            <span className="sr-only">Pular</span>
          </button>
          <button
            type="button"
            title="Candidatar-se"
            disabled={!top}
            onClick={() => act("like")}
            className={cn(actionBase, "pulse-subtle size-14 border-emerald-500 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-400/10")}
          >
            <Heart className="size-6" />
            <span className="sr-only">Candidatar-se</span>
          </button>
          <button
            type="button"
            title="Guardar para depois"
            disabled={!top}
            onClick={() => act("save")}
            className={cn(actionBase, "size-12 border-sky-400/80 text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-400/10")}
          >
            <Bookmark className="size-5" />
            <span className="sr-only">Guardar</span>
          </button>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">
          Arraste: direita candidata, esquerda pula, para cima guarda.
        </p>
      </section>

      {/* Right: project detail (desktop) */}
      <aside className="sticky top-24 hidden lg:col-span-4 lg:block">
        <div className={cn(panel, "flex flex-col gap-4 p-5")}>
          {top && compat ? (
            <>
              <ProjectDetail project={top} compat={compat} />
              <Button
                className="h-11 w-full gap-2 rounded-2xl bg-emerald-600 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg shadow-emerald-600/25 hover:bg-emerald-500"
                onClick={() => act("like")}
              >
                <Heart /> Candidatar-me a este projeto
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Os detalhes do projeto aparecem aqui.
            </p>
          )}
        </div>
      </aside>

      {/* Mobile/tablet detail */}
      <Dialog open={detail && !!top} onOpenChange={setDetail}>
        <DialogContent className="max-h-[88vh] gap-3 overflow-y-auto rounded-3xl sm:max-w-md">
          <DialogTitle className="sr-only">{top?.title}</DialogTitle>
          <DialogDescription className="sr-only">Detalhes e requisitos do projeto</DialogDescription>
          {top && compat && <ProjectDetail project={top} compat={compat} />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetail(false)}>
              Voltar ao card
            </Button>
            <Button
              className="bg-emerald-600 text-white hover:bg-emerald-500"
              onClick={() => {
                setDetail(false);
                act("like");
              }}
            >
              <Heart /> Candidatar-me
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ApplyDialog
        project={top ?? null}
        compat={compat}
        open={applying}
        onOpenChange={setApplying}
        onConfirm={confirmApply}
      />

      <Dialog open={sent} onOpenChange={setSent}>
        <DialogContent className="overflow-hidden rounded-3xl border-emerald-400 text-center dark:border-emerald-500/40">
          <div className="pointer-events-none absolute -top-12 -left-12 size-32 rounded-full bg-emerald-500/20 blur-2xl" />
          <div className="pointer-events-none absolute -right-12 -bottom-12 size-32 rounded-full bg-sky-500/20 blur-2xl" />
          <div className="brand-gradient-bg mx-auto flex size-16 animate-bounce items-center justify-center rounded-3xl text-white shadow-lg shadow-pink-500/30">
            <Heart className="size-7" />
          </div>
          <DialogTitle className="text-xl font-black">Candidatura enviada!</DialogTitle>
          <DialogDescription>
            O publicador recebeu o seu perfil e a sua mensagem. Você acompanha a resposta em
            Candidaturas.
          </DialogDescription>
          <div className="relative flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-left dark:border-slate-700 dark:bg-slate-800/80">
            <span className="text-3xl">{unlocked[0]?.emoji ?? "⭐"}</span>
            <div>
              <strong className="block text-xs font-bold text-amber-900 dark:text-amber-300">
                {unlocked[0] ? `Selo "${unlocked[0].title}" conquistado` : "Continue assim!"}
              </strong>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                +{XP.apply} XP somados à sua jornada científica
              </span>
            </div>
          </div>
          <div className="relative grid gap-2">
            <Button
              className="h-10 w-full rounded-xl bg-emerald-600 text-xs font-extrabold tracking-wider text-white uppercase hover:bg-emerald-500"
              onClick={() => router.push("/student/applications")}
            >
              Ver minhas candidaturas
            </Button>
            <Button variant="outline" className="h-10 w-full rounded-xl" onClick={() => setSent(false)}>
              Continuar explorando
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
