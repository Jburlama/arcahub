import { Lock } from "lucide-react";
import type { Progress } from "@/lib/gamification";
import { cn } from "@/lib/utils";

export function LevelBar({ progress, className }: { progress: Progress; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] text-sky-600 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-400">
          Nível {progress.level} · {progress.levelName}
        </span>
        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
          {progress.ceiling === null ? `${progress.xp} XP` : `${progress.xp} / ${progress.ceiling} XP`}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="brand-gradient-bg h-full rounded-full transition-all duration-500"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}

export function SealRow({ progress }: { progress: Progress }) {
  return (
    <div className="flex gap-2">
      {progress.seals.map((s) => (
        <div
          key={s.id}
          title={s.earned ? `${s.title}: conquistado` : `${s.title}: ${s.hint}`}
          className={cn(
            "flex size-9 items-center justify-center rounded-xl border text-base",
            s.earned
              ? "border-amber-300 bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40"
              : "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800",
          )}
        >
          {s.earned ? s.emoji : <Lock className="size-3" />}
          <span className="sr-only">
            {s.title} {s.earned ? "(conquistado)" : `(bloqueado: ${s.hint})`}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProgressCard({ progress }: { progress: Progress }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]">
      <LevelBar progress={progress} />
      <div className="border-t border-slate-100 pt-2 dark:border-slate-800">
        <span className="mb-2 block text-[10px] font-extrabold tracking-wider text-slate-400 uppercase dark:text-slate-500">
          Selos de destaque
        </span>
        <SealRow progress={progress} />
      </div>
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        Ganhe XP: +50 por candidatura, +10 por projeto guardado e +100 por candidatura aprovada.
      </p>
    </div>
  );
}
