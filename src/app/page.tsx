"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, GraduationCap, Trash2 } from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TagInput } from "@/components/tag-input";
import { actions, useAppState } from "@/lib/store";
import type { PublisherKind, Role } from "@/lib/types";

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function StudentForm({ onDone }: { onDone: () => void }) {
  const { projects } = useAppState();
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [uf, setUf] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const areas = [...new Set(projects.map((p) => p.area))].sort();
  const valid = name.trim() && area.trim() && city.trim() && uf.trim().length === 2;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    actions.createStudent({
      name: name.trim(),
      area: area.trim(),
      city: city.trim(),
      uf: uf.trim().toUpperCase(),
      skills,
      interests,
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="st-name">Nome</Label>
        <Input id="st-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="st-area">Área de conhecimento</Label>
        <Input
          id="st-area"
          list="areas"
          placeholder="Ex.: Biologia"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        />
        <datalist id="areas">
          {areas.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
      </div>
      <div className="grid grid-cols-[1fr_5rem] gap-2">
        <div className="grid gap-1.5">
          <Label htmlFor="st-city">Cidade</Label>
          <Input id="st-city" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="st-uf">UF</Label>
          <Input id="st-uf" maxLength={2} value={uf} onChange={(e) => setUf(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="st-skills">Habilidades (Enter para adicionar)</Label>
        <TagInput
          id="st-skills"
          tags="below"
          value={skills}
          onChange={setSkills}
          placeholder="Ex.: Python"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="st-interests">Interesses (Enter para adicionar)</Label>
        <TagInput
          id="st-interests"
          tags="below"
          value={interests}
          onChange={setInterests}
          placeholder="Ex.: Ecologia"
        />
      </div>
      <Button type="submit" disabled={!valid}>
        Entrar como estudante
      </Button>
    </form>
  );
}

function PublisherForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<PublisherKind>("professor");
  const [organization, setOrganization] = useState("");
  const valid = name.trim().length > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    actions.createPublisher({
      name: name.trim(),
      kind,
      organization: organization.trim() || name.trim(),
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="pb-name">Nome</Label>
        <Input id="pb-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="pb-kind">Tipo</Label>
        <select
          id="pb-kind"
          className={selectClass}
          value={kind}
          onChange={(e) => setKind(e.target.value as PublisherKind)}
        >
          <option value="professor">Professor</option>
          <option value="instituicao">Instituição</option>
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="pb-org">Nome da instituição (opcional)</Label>
        <Input id="pb-org" value={organization} onChange={(e) => setOrganization(e.target.value)} />
      </div>
      <Button type="submit" disabled={!valid}>
        Entrar como publicador
      </Button>
    </form>
  );
}

export default function Home() {
  const router = useRouter();
  const { students, publishers } = useAppState();
  const myStudents = students.filter((s) => s.id.startsWith("u"));
  const myPublishers = publishers.filter((p) => p.id.startsWith("u"));

  const [toDelete, setToDelete] = useState<{ role: Role; id: string; name: string } | null>(null);

  const go = (role: Role) => router.push(role === "student" ? "/student" : "/publisher");

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex w-full items-center justify-between">
          <Brand />
          <ThemeToggle />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">Ciência ao seu alcance</h1>
        <p className="text-muted-foreground">
          Conectamos estudantes a projetos de iniciativa científica. Crie um perfil para começar.
        </p>
      </div>

      <Card className="rounded-3xl">
        <CardContent>
          <Tabs defaultValue="student">
            <TabsList className="mb-4 h-10 w-full rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/80">
              <TabsTrigger value="student">
                <GraduationCap /> Estudante
              </TabsTrigger>
              <TabsTrigger value="publisher">
                <Building2 /> Publicador
              </TabsTrigger>
            </TabsList>
            <TabsContent value="student">
              <StudentForm onDone={() => go("student")} />
            </TabsContent>
            <TabsContent value="publisher">
              <PublisherForm onDone={() => go("publisher")} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {(myStudents.length > 0 || myPublishers.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Seus perfis</CardTitle>
            <CardDescription>Volte para um perfil que você já criou.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {myStudents.map((s) => (
              <div key={s.id} className="flex gap-2">
                <Button
                  variant="outline"
                  className="min-w-0 flex-1 justify-start"
                  onClick={() => {
                    actions.login("student", s.id);
                    go("student");
                  }}
                >
                  <GraduationCap /> <span className="truncate">{s.name} · estudante</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-rose-500"
                  title={`Apagar perfil de ${s.name}`}
                  onClick={() => setToDelete({ role: "student", id: s.id, name: s.name })}
                >
                  <Trash2 />
                  <span className="sr-only">Apagar perfil de {s.name}</span>
                </Button>
              </div>
            ))}
            {myPublishers.map((p) => (
              <div key={p.id} className="flex gap-2">
                <Button
                  variant="outline"
                  className="min-w-0 flex-1 justify-start"
                  onClick={() => {
                    actions.login("publisher", p.id);
                    go("publisher");
                  }}
                >
                  <Building2 /> <span className="truncate">{p.name} · publicador</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-rose-500"
                  title={`Apagar perfil de ${p.name}`}
                  onClick={() => setToDelete({ role: "publisher", id: p.id, name: p.name })}
                >
                  <Trash2 />
                  <span className="sr-only">Apagar perfil de {p.name}</span>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Apagar perfil de {toDelete?.name}?</DialogTitle>
            <DialogDescription>
              {toDelete?.role === "publisher"
                ? "Os projetos publicados por este perfil e as candidaturas recebidas também serão apagados."
                : "As candidaturas e os projetos salvos por este perfil também serão apagados."}{" "}
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (toDelete?.role === "student") actions.deleteStudent(toDelete.id);
                else if (toDelete) actions.deletePublisher(toDelete.id);
                setToDelete(null);
              }}
            >
              Apagar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
