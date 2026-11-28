"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StudentProfileView } from "@/components/profile-view";
import { TagInput } from "@/components/tag-input";
import { useStudent } from "@/components/use-student";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actions } from "@/lib/store";
import type { Student } from "@/lib/types";

function Form({ student }: { student: Student }) {
  const [draft, setDraft] = useState<Student>(student);
  const set = <K extends keyof Student>(key: K, value: Student[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const valid =
    draft.name.trim() && draft.area.trim() && draft.city.trim() && draft.uf.trim().length === 2;
  const dirty = JSON.stringify(draft) !== JSON.stringify(student);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const { id: _id, ...rest } = draft;
    void _id;
    actions.updateStudent(student.id, {
      ...rest,
      name: rest.name.trim(),
      area: rest.area.trim(),
      city: rest.city.trim(),
      uf: rest.uf.trim().toUpperCase(),
      bio: rest.bio.trim(),
      school: rest.school?.trim() || undefined,
      contact: rest.contact?.trim() || undefined,
      link: rest.link?.trim() || undefined,
    });
    toast.success("Perfil atualizado");
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <form
        onSubmit={save}
        className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]"
      >
        <div className="grid gap-1.5">
          <Label htmlFor="pf-name">Nome</Label>
          <Input id="pf-name" value={draft.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-school">Escola, curso ou instituição de ensino</Label>
          <Input
            id="pf-school"
            placeholder="Ex.: UFPE · Ciências Biológicas, 3º semestre"
            value={draft.school ?? ""}
            onChange={(e) => set("school", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-area">Área de conhecimento</Label>
          <Input id="pf-area" value={draft.area} onChange={(e) => set("area", e.target.value)} />
        </div>
        <div className="grid grid-cols-[1fr_5rem] gap-2">
          <div className="grid gap-1.5">
            <Label htmlFor="pf-city">Cidade</Label>
            <Input id="pf-city" value={draft.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pf-uf">UF</Label>
            <Input
              id="pf-uf"
              maxLength={2}
              value={draft.uf}
              onChange={(e) => set("uf", e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-bio">Sobre você</Label>
          <Textarea
            id="pf-bio"
            rows={5}
            maxLength={600}
            placeholder="Conte quem você é, o que já fez e o que busca numa iniciação científica."
            value={draft.bio}
            onChange={(e) => set("bio", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-skills">Habilidades (Enter para adicionar)</Label>
          <TagInput
            id="pf-skills"
            tags="none"
            placeholder="Ex.: Python"
            value={draft.skills}
            onChange={(t) => set("skills", t)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-interests">Interesses (Enter para adicionar)</Label>
          <TagInput
            id="pf-interests"
            tags="none"
            placeholder="Ex.: Ecologia"
            value={draft.interests}
            onChange={(t) => set("interests", t)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-contact">E-mail de contato</Label>
          <Input
            id="pf-contact"
            type="email"
            value={draft.contact ?? ""}
            onChange={(e) => set("contact", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pf-link">Link (Lattes, GitHub, LinkedIn)</Label>
          <Input
            id="pf-link"
            placeholder="https://"
            value={draft.link ?? ""}
            onChange={(e) => set("link", e.target.value)}
          />
        </div>
        <Button type="submit" disabled={!valid || !dirty}>
          Salvar perfil
        </Button>
      </form>

      <div className="flex flex-col gap-2 lg:sticky lg:top-24">
        <p className="text-xs font-semibold text-muted-foreground">
          Assim os publicadores veem o seu perfil. Habilidades e interesses adicionados aparecem aqui.
        </p>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]">
          <StudentProfileView
            student={draft}
            onRemoveSkill={(t) => set("skills", draft.skills.filter((x) => x !== t))}
            onRemoveInterest={(t) => set("interests", draft.interests.filter((x) => x !== t))}
          />
        </div>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  const student = useStudent();
  if (!student) return null;
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Meu perfil</h1>
      <Form key={student.id} student={student} />
    </div>
  );
}
