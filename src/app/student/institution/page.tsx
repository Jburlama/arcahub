"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BackButton } from "@/components/back-button";
import { InstitutionProfileView } from "@/components/profile-view";
import { projectHref } from "@/lib/routes";
import { useAppState } from "@/lib/store";

const panel =
  "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]";

function InstitutionPageContent() {
  const id = useSearchParams().get("id");
  const { publishers } = useAppState();
  const publisher = publishers.find((p) => p.id === id);

  if (!publisher) {
    return (
      <div className={panel}>
        <p className="font-bold">Instituição não encontrada</p>
        <Link href="/student/search" className="mt-3 inline-block text-sm font-semibold text-sky-500">
          Buscar instituições
        </Link>
      </div>
    );
  }

  return (
    <div className={panel}>
      <InstitutionProfileView publisher={publisher} projectHref={projectHref} />
    </div>
  );
}

export default function InstitutionPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <BackButton fallback="/student/search" />
      <Suspense fallback={null}>
        <InstitutionPageContent />
      </Suspense>
    </div>
  );
}
