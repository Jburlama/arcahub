"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const root = () => document.documentElement;

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(root(), { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => root().classList.contains("dark"),
    () => true,
  );

  function toggle() {
    const next = !dark;
    root().classList.toggle("dark", next);
    try {
      localStorage.setItem("arcahub:theme", next ? "dark" : "light");
    } catch {
      // storage unavailable: theme applies for this session only
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title="Alternar entre modo claro e escuro"
      className="flex size-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-amber-500 shadow-sm transition hover:scale-105 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-amber-300"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      <span className="sr-only">Alternar tema</span>
    </button>
  );
}
