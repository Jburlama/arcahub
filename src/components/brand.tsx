import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="brand-gradient-bg flex size-10 items-center justify-center rounded-2xl text-white shadow-md shadow-purple-500/20">
        <FlaskConical className="size-5" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="brand-gradient-text text-2xl font-black tracking-tight lowercase">
          arcahub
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
