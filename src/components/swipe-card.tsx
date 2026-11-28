"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { ArrowUp, Bookmark, ChevronUp, Heart, MapPin, Users, X } from "lucide-react";
import type { Compatibility } from "@/lib/compat";
import { areaStyle, assetPath } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { PUBLISHER_KIND_LABEL, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CompatBadge } from "./compat-badge";

export type SwipeAction = "like" | "dislike" | "save";
export type ExitDir = { x: number; y: number };

export const EXIT: Record<SwipeAction, ExitDir> = {
  like: { x: 600, y: 0 },
  dislike: { x: -600, y: 0 },
  save: { x: 0, y: -600 },
};

const THRESHOLD = 110;

const chip =
  "inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

/** Front of a card: banner, title, summary. Requirements stay in the detail view. */
export function ProjectFace({
  project,
  compat,
  badge,
  hideDetailOnDesktop = false,
}: {
  project: Project;
  compat: Compatibility;
  /** Optional status chip shown over the banner (e.g. application status). */
  badge?: React.ReactNode;
  /** Hide the "see requirements" affordance on large screens, where a side panel already shows it. */
  hideDetailOnDesktop?: boolean;
}) {
  const { publishers } = useAppState();
  const publisher = publishers.find((p) => p.id === project.publisherId);
  const style = areaStyle(project.area);

  return (
    <div className="flex h-full flex-col">
      <div className={cn("relative h-[52%] shrink-0 overflow-hidden bg-gradient-to-br", style.gradient)}>
        {project.image ? (
          <Image
            src={assetPath(project.image)}
            alt=""
            fill
            unoptimized
            draggable={false}
            sizes="(min-width: 1024px) 480px, 420px"
            className="object-cover select-none"
          />
        ) : (
          <>
            <span
              aria-hidden
              className="absolute -right-3 -bottom-8 text-[10rem] leading-none opacity-25 select-none"
            >
              {style.emoji}
            </span>
            <span aria-hidden className="absolute top-1/2 left-6 -translate-y-1/2 text-6xl select-none">
              {style.emoji}
            </span>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
        <div className="absolute top-4 left-4 flex flex-col items-start gap-1.5">
          <span className="inline-flex items-center rounded-full border border-white/30 bg-slate-950/40 px-3 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase backdrop-blur-md">
            {project.area}
          </span>
        </div>
        <div className="absolute top-4 right-4">
          <CompatBadge percent={compat.percent} className="bg-emerald-500/90 text-white backdrop-blur-md dark:text-white" />
        </div>
        {badge && <div className="absolute bottom-8 left-4">{badge}</div>}
        <div
          className={cn(
            "absolute right-4 bottom-8 flex size-10 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white shadow-lg backdrop-blur-md",
            hideDetailOnDesktop && "lg:hidden",
          )}
        >
          <ArrowUp className="size-4" />
        </div>
      </div>

      <div className="relative z-10 -mt-4 flex flex-1 flex-col justify-between rounded-t-[28px] border-t border-slate-100 bg-card p-4 sm:p-5 dark:border-slate-800">
        <div>
          <h2 className="text-base leading-snug font-extrabold tracking-tight sm:text-lg">
            {project.title}
          </h2>
          <p className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            {publisher?.name} · {publisher && PUBLISHER_KIND_LABEL[publisher.kind]}
          </p>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {project.description}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className={chip}>
              <MapPin className="size-3" />
              {project.remote ? "Remoto" : `${project.city}/${project.uf}`}
            </span>
            <span className={chip}>
              <Users className="size-3" />
              {project.slots} {project.slots === 1 ? "vaga" : "vagas"}
            </span>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center justify-center gap-1.5 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
            hideDetailOnDesktop && "lg:hidden",
          )}
        >
          <span>Toque para ver os requisitos</span>
          <ChevronUp className="size-3 animate-bounce text-sky-500" />
        </div>
      </div>
    </div>
  );
}

export function SwipeCard({
  project,
  compat,
  onSwipe,
  onOpen,
  exitDir,
}: {
  project: Project;
  compat: Compatibility;
  onSwipe: (action: SwipeAction) => void;
  onOpen: () => void;
  exitDir: ExitDir;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-12, 12]);
  const likeOpacity = useTransform(x, [20, THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-THRESHOLD, -20], [1, 0]);
  const saveOpacity = useTransform(y, [-THRESHOLD, -20], [1, 0]);
  // A drag ends with a click on the element; ignore that click.
  const dragged = useRef(false);
  const start = useRef({ x: 0, y: 0 });

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { x: dx, y: dy } = info.offset;
    if (dy < -THRESHOLD && Math.abs(dy) > Math.abs(dx)) onSwipe("save");
    else if (dx > THRESHOLD) onSwipe("like");
    else if (dx < -THRESHOLD) onSwipe("dislike");
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-pointer touch-none overflow-hidden rounded-[32px] border border-slate-200/90 bg-card shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)] active:cursor-grabbing dark:border-slate-800 dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]"
      style={{ x, y, rotate }}
      drag
      dragSnapToOrigin
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
      onPointerDown={(e) => {
        dragged.current = false;
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      // A click anywhere on the card opens the project, unless it ended a drag.
      onClick={(e) => {
        const moved = Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y);
        if (!dragged.current && moved < 8) onOpen();
      }}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      custom={exitDir}
      variants={{
        exit: (dir: ExitDir) => ({
          x: dir.x,
          y: dir.y,
          opacity: 0,
          rotate: dir.x / 40,
          transition: { duration: 0.25 },
        }),
      }}
      exit="exit"
    >
      <ProjectFace
        project={project}
        compat={compat}
        hideDetailOnDesktop
      />
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute top-16 left-5 -rotate-12 rounded-xl border-4 border-emerald-500 bg-slate-950/30 px-3 py-1 text-xl font-black text-emerald-400 backdrop-blur-sm"
      >
        <Heart className="mr-1 inline size-5" /> CANDIDATAR
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute top-16 right-5 rotate-12 rounded-xl border-4 border-rose-500 bg-slate-950/30 px-3 py-1 text-xl font-black text-rose-400 backdrop-blur-sm"
      >
        <X className="mr-1 inline size-5" /> PULAR
      </motion.div>
      <motion.div
        style={{ opacity: saveOpacity }}
        className="pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 rounded-xl border-4 border-sky-500 bg-slate-950/30 px-3 py-1 text-xl font-black text-sky-400 backdrop-blur-sm"
      >
        <Bookmark className="mr-1 inline size-5" /> GUARDAR
      </motion.div>
    </motion.div>
  );
}
