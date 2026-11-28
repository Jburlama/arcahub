"use client";

import { useState } from "react";
import { Check, UserRound, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getCompatibility } from "@/lib/compat";
import { actions, useAppState } from "@/lib/store";
import type { Project } from "@/lib/types";
import { CompatBadge } from "./compat-badge";
import { ProfileDialog, StudentProfileView } from "./profile-view";
import { StatusBadge } from "./status-badge";

export function CandidatesSheet({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { applications, students } = useAppState();
  const [profileId, setProfileId] = useState<string | null>(null);
  const profile = students.find((s) => s.id === profileId) ?? null;
  const list = project
    ? applications
        .filter((a) => a.projectId === project.id)
        .map((a) => ({ app: a, student: students.find((s) => s.id === a.studentId) }))
        .filter((x): x is { app: typeof x.app; student: NonNullable<typeof x.student> } => !!x.student)
        .map((x) => ({ ...x, compat: getCompatibility(x.student, project) }))
        .sort((a, b) => b.compat.percent - a.compat.percent)
    : [];

  return (
    <Sheet open={!!project} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Candidatos</SheetTitle>
          <SheetDescription>{project?.title}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-3 px-4 pb-4">
          {list.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma candidatura ainda.</p>
          )}
          {list.map(({ app, student, compat }) => (
            <div key={app.id} className="flex flex-col gap-2 rounded-lg border p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{student.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {student.area} · {student.city}/{student.uf}
                  </p>
                </div>
                <CompatBadge percent={compat.percent} force />
              </div>
              <div className="flex flex-wrap gap-1">
                {[...student.skills, ...student.interests].map((t) => (
                  <Badge key={t} variant={compat.matched.includes(t) ? "default" : "outline"}>
                    {t}
                  </Badge>
                ))}
              </div>
              {compat.missing.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Falta: {compat.missing.join(", ")}
                </p>
              )}
              <Button variant="ghost" size="sm" className="w-fit" onClick={() => setProfileId(student.id)}>
                <UserRound /> Ver perfil completo
              </Button>
              {app.message && (
                <p className="rounded-md bg-muted px-3 py-2 text-sm">“{app.message}”</p>
              )}
              {app.status === "pending" ? (
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => actions.decide(app.id, "approved")}>
                    <Check /> Aprovar
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => actions.decide(app.id, "rejected")}
                  >
                    <X /> Recusar
                  </Button>
                </div>
              ) : (
                <StatusBadge status={app.status} />
              )}
            </div>
          ))}
        </div>
      </SheetContent>
      <ProfileDialog
        open={!!profile}
        onOpenChange={(o) => !o && setProfileId(null)}
        title={profile?.name ?? "Perfil"}
      >
        {profile && <StudentProfileView student={profile} />}
      </ProfileDialog>
    </Sheet>
  );
}
