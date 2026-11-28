import { ThinkerLogo } from "./thinker-logo";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-gradient-to-tr from-sky-500/10 via-purple-500/10 to-pink-500/10 p-1 shadow-sm dark:border-slate-800">
        <ThinkerLogo className="size-9" />
      </div>
      <div className="flex flex-col items-start text-left leading-none">
        <span className="brand-gradient-text text-2xl font-black tracking-tight lowercase">
          thinker
        </span>
        <span className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
          plataforma de iniciativas científicas
        </span>
      </div>
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const text = ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  return (
    <div
      className={cn(
        "rounded-2xl bg-gradient-to-tr from-sky-400 via-purple-500 to-pink-500 p-0.5 shadow-sm",
        className ?? "size-9",
      )}
    >
      <div className="flex size-full items-center justify-center rounded-[14px] bg-white text-xs font-black text-sky-600 dark:bg-slate-900 dark:text-sky-400">
        {text}
      </div>
    </div>
  );
}
