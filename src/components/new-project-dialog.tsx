"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actions } from "@/lib/store";
import { TagInput } from "./tag-input";

const EMPTY = {
  title: "",
  description: "",
  area: "",
  city: "",
  uf: "",
  remote: false,
  slots: 1,
  requirements: [] as string[],
};

export function NewProjectDialog({
  publisherId,
  open,
  onOpenChange,
}: {
  publisherId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [form, setForm] = useState(EMPTY);
  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const valid =
    form.title.trim() &&
    form.description.trim() &&
    form.area.trim() &&
    form.slots >= 1 &&
    (form.remote || (form.city.trim() && form.uf.trim().length === 2));

  function submit() {
    if (!valid) return;
    actions.createProject({
      publisherId,
      title: form.title.trim(),
      description: form.description.trim(),
      area: form.area.trim(),
      city: form.city.trim(),
      uf: form.uf.trim().toUpperCase(),
      remote: form.remote,
      slots: form.slots,
      requirements: form.requirements,
    });
    toast.success("Projeto publicado");
    setForm(EMPTY);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>
            Os requisitos são obrigatórios para o projeto, mas estudantes podem se candidatar
            mesmo sem atender a todos.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="np-title">Título</Label>
            <Input id="np-title" value={form.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="np-desc">Descrição</Label>
            <Textarea
              id="np-desc"
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="np-area">Área de conhecimento</Label>
            <Input
              id="np-area"
              placeholder="Ex.: Biologia"
              value={form.area}
              onChange={(e) => set("area", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-[1fr_5rem_5rem] gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor="np-city">Cidade</Label>
              <Input id="np-city" value={form.city} onChange={(e) => set("city", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="np-uf">UF</Label>
              <Input
                id="np-uf"
                maxLength={2}
                value={form.uf}
                onChange={(e) => set("uf", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="np-slots">Vagas</Label>
              <Input
                id="np-slots"
                type="number"
                min={1}
                value={form.slots}
                onChange={(e) => set("slots", Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.remote}
              onChange={(e) => set("remote", e.target.checked)}
            />
            Pode ser feito remotamente
          </label>
          <div className="grid gap-1.5">
            <Label htmlFor="np-req">Requisitos (Enter para adicionar)</Label>
            <TagInput
              id="np-req"
              value={form.requirements}
              onChange={(tags) => set("requirements", tags)}
              placeholder="Ex.: Python"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={!valid} onClick={submit}>
            Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
