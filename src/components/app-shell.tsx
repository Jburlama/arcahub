"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bookmark, Compass, FolderKanban, Heart, LogOut, RotateCcw, Search, User } from "lucide-react";
import { Avatar, Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { actions, useHydrated, useSessionUser } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PUBLISHER_KIND_LABEL, type Role } from "@/lib/types";

const NAV: Record<Role, { href: string; label: string; icon: typeof Compass }[]> = {
  student: [
    { href: "/student", label: "Descobrir", icon: Compass },
    { href: "/student/search", label: "Buscar", icon: Search },
    { href: "/student/saved", label: "Salvos", icon: Bookmark },
    { href: "/student/applications", label: "Candidaturas", icon: Heart },
    { href: "/student/profile", label: "Perfil", icon: User },
  ],
  publisher: [
    { href: "/publisher", label: "Meus projetos", icon: FolderKanban },
    { href: "/publisher/profile", label: "Perfil", icon: User },
  ],
};

const iconButton =
  "flex size-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-600 shadow-sm transition hover:text-slate-900 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:text-white";

export function AppShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const hydrated = useHydrated();
  const session = useSessionUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && (!session || session.role !== role)) router.replace("/");
  }, [hydrated, session, role, router]);

  if (!hydrated || !session || session.role !== role) {
    return <div className="flex-1" />;
  }

  const subtitle =
    session.role === "student"
      ? `${session.user.area} · ${session.user.city}/${session.user.uf}`
      : `${PUBLISHER_KIND_LABEL[session.user.kind]} · ${session.user.organization}`;

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="sticky top-0 z-40 flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur-md sm:px-6 dark:border-slate-800/80 dark:bg-[#0c1222]/95">
        <Link href="/">
          <Brand />
        </Link>

        <nav className="order-last flex w-full items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold md:order-none md:w-auto dark:border-slate-800 dark:bg-slate-900/80">
          {NAV[role].map((item) => {
            const active = pathname === item.href || pathname === `${item.href}/`;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-slate-600 transition-colors hover:text-slate-900 md:flex-none dark:text-slate-400 dark:hover:text-white",
                  active &&
                    "bg-white font-bold text-sky-600 shadow-sm dark:bg-slate-800 dark:text-sky-400",
                )}
              >
                <item.icon className="size-3.5" /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            title="Resetar dados da demo"
            className={iconButton}
            onClick={() => actions.reset()}
          >
            <RotateCcw className="size-4" />
            <span className="sr-only">Resetar dados</span>
          </button>
          <button
            type="button"
            title="Trocar perfil"
            className={iconButton}
            onClick={() => {
              actions.logout();
              router.replace("/");
            }}
          >
            <LogOut className="size-4" />
            <span className="sr-only">Trocar perfil</span>
          </button>
          <Link
            href={role === "student" ? "/student/profile" : "/publisher/profile"}
            title="Abrir meu perfil"
            className="flex items-center gap-2 rounded-2xl border-l border-slate-200 pl-2 transition-opacity hover:opacity-80 dark:border-slate-800"
          >
            <Avatar name={session.user.name} />
            <div className="hidden flex-col text-left lg:flex">
              <span className="text-xs leading-tight font-bold">{session.user.name}</span>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="inline-block size-1.5 rounded-full bg-emerald-500" /> {subtitle}
              </span>
            </div>
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 p-3 sm:p-5 lg:p-6">{children}</main>
    </div>
  );
}
