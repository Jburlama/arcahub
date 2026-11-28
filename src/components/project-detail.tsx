"use client";

import Image from "next/image";
import { Building2, Check, Circle, FlaskConical, MapPin, Users } from "lucide-react";
import type { Compatibility } from "@/lib/compat";
import { areaStyle, assetPath } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { PUBLISHER_KIND_LABEL, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CompatBadge } from "./compat-badge";

const fact =
  "rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900/60";

export function Block({
  icon: Icon,
  title,
  tone = "sky",
  children,
}: {
  icon: typeof FlaskConical;
  title: string;
  tone?: "sky" | "emerald";
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mb-2.5 flex items-center gap-2">
        <div
          className={cn(
            "flex size-6 items-center justify-center rounded-md",
            tone === "sky"
              ? "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400"
              : "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
          )}
        >
          <Icon className="size-3.5" />
        </div>
        <h4 className="text-xs font-bold tracking-wider uppercase">{title}</h4>
      </div>
      {children}
    </div>
  );
}

/** Full project view: facts, description and requirements. */
export function ProjectDetail({
  project,
  compat,
  onViewPublisher,
}: {
  project: Project;
  compat: Compatibility;
  /** When set, the publisher row gets a button to open the institution profile. */
  onViewPublisher?: () => void;
}) {
  const { publishers } = useAppState();
  const publisher = publishers.find((p) => p.id === project.publisherId);
  const style = areaStyle(project.area);

  return (
    <div className="flex flex-col gap-3.5">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl bg-gradient-to-br p-4 pt-28 text-white",
          style.gradient,
        )}
      >
        {project.image ? (
          <>
            <Image
              src={assetPath(project.image)}
              alt=""
              fill
              unoptimized
              sizes="448px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-950/15" />
          </>
        ) : (
          <span aria-hidden className="absolute -right-2 -bottom-6 text-8xl opacity-25 select-none">
            {style.emoji}
          </span>
        )}
        <div className="relative flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-slate-950/40 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase backdrop-blur-md">
            {project.area}
          </span>
          {project.status === "closed" && (
            <span className="rounded-full bg-slate-950/40 px-2.5 py-0.5 text-[10px] font-bold">
              Vagas encerradas
            </span>
          )}
          <CompatBadge percent={compat.percent} className="bg-emerald-500/90 text-white dark:text-white" />
        </div>
        <h3 className="relative mt-2 text-base leading-tight font-extrabold">{project.title}</h3>
        <p className="relative text-xs font-medium text-white/80">
          {publisher?.name} · {publisher && PUBLISHER_KIND_LABEL[publisher.kind]}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={fact}>
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <MapPin className="size-3" /> Local
          </span>
          <strong className="text-xs font-bold text-sky-600 dark:text-sky-400">
            {project.remote ? "Remoto" : `${project.city}/${project.uf}`}
          </strong>
        </div>
        <div className={fact}>
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <Users className="size-3" /> Vagas
          </span>
          <strong className="text-xs font-bold">{project.slots}</strong>
        </div>
        <div className={cn(fact, "col-span-2 flex items-center justify-between gap-2")}>
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              <Building2 className="size-3" /> Publicado por
            </span>
            <strong className="text-xs font-bold">
              {publisher?.name}
              {publisher && publisher.organization !== publisher.name && ` · ${publisher.organization}`}
            </strong>
          </div>
          {onViewPublisher && (
            <button
              type="button"
              onClick={onViewPublisher}
              className="shrink-0 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
            >
              Ver perfil
            </button>
          )}
        </div>
      </div>

      <Block icon={FlaskConical} title="Sobre o projeto">
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {project.description}
        </p>
      </Block>

      <Block icon={Check} title="Requisitos" tone="emerald">
        {project.requirements.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">Nenhum requisito específico.</p>
        ) : (
          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {project.requirements.map((r) => {
              const ok = compat.matched.includes(r);
              return (
                <li key={r} className="flex items-center gap-2">
                  {ok ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Circle className="size-3 text-slate-400" />
                  )}
                  <span className={cn(ok && "font-bold")}>{r}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Block>
    </div>
  );
}
