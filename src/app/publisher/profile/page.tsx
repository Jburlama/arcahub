"use client";

import { useState } from "react";
import { toast } from "sonner";
import { InstitutionProfileView } from "@/components/profile-view";
import { usePublisher } from "@/components/use-student";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actions } from "@/lib/store";
import type { Publisher } from "@/lib/types";

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function Form({ publisher }: { publisher: Publisher }) {
  const [draft, setDraft] = useState<Publisher>(publisher);
  const set = <K extends keyof Publisher>(key: K, value: Publisher[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const ufOk = !draft.uf || draft.uf.trim().length === 2;
  const valid = draft.name.trim() && draft.organization.trim() && ufOk;
  const dirty = JSON.stringify(draft) !== JSON.stringify(publisher);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const { id: _id, ...rest } = draft;
    void _id;
    actions.updatePublisher(publisher.id, {
      ...rest,
      name: rest.name.trim(),
      organization: rest.organization.trim(),
      about: rest.about?.trim() || undefined,
      website: rest.website?.trim() || undefined,
      city: rest.city?.trim() || undefined,
      uf: rest.uf?.trim().toUpperCase() || undefined,
      contact: rest.contact?.trim() || undefined,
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
          <Label htmlFor="pp-name">Seu nome</Label>
          <Input id="pp-name" value={draft.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pp-kind">Tipo</Label>
          <select
            id="pp-kind"
            className={selectClass}
            value={draft.kind}
            onChange={(e) => set("kind", e.target.value as Publisher["kind"])}
          >
            <option value="professor">Professor</option>
            <option value="instituicao">Instituição</option>
          </select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pp-org">Nome da instituição</Label>
          <Input
            id="pp-org"
            value={draft.organization}
            onChange={(e) => set("organization", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pp-about">Sobre a instituição</Label>
          <Textarea
            id="pp-about"
            rows={6}
            maxLength={800}
            placeholder="Descreva a instituição, a área de atuação e o tipo de projeto que vocês orientam."
            value={draft.about ?? ""}
            onChange={(e) => set("about", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-[1fr_5rem] gap-2">
          <div className="grid gap-1.5">
            <Label htmlFor="pp-city">Cidade</Label>
            <Input id="pp-city" value={draft.city ?? ""} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pp-uf">UF</Label>
            <Input
              id="pp-uf"
              maxLength={2}
              value={draft.uf ?? ""}
              onChange={(e) => set("uf", e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pp-site">Site</Label>
          <Input
            id="pp-site"
            placeholder="https://"
            value={draft.website ?? ""}
            onChange={(e) => set("website", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pp-contact">E-mail de contato</Label>
          <Input
            id="pp-contact"
            type="email"
            value={draft.contact ?? ""}
            onChange={(e) => set("contact", e.target.value)}
          />
        </div>
        <Button type="submit" disabled={!valid || !dirty}>
          Salvar perfil
        </Button>
      </form>

      <div className="flex flex-col gap-2 lg:sticky lg:top-24">
        <p className="text-xs font-semibold text-muted-foreground">
          Assim os estudantes veem a sua instituição
        </p>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800/90 dark:bg-[#111827]">
          <InstitutionProfileView publisher={draft} />
        </div>
      </div>
    </div>
  );
}

export default function PublisherProfilePage() {
  const publisher = usePublisher();
  if (!publisher) return null;
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Perfil da instituição</h1>
      <Form key={publisher.id} publisher={publisher} />
    </div>
  );
}
