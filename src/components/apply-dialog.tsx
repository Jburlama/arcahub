"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Compatibility } from "@/lib/compat";
import type { Project } from "@/lib/types";
import { CompatBadge } from "./compat-badge";

export function ApplyDialog({
  project,
  compat,
  open,
  onOpenChange,
  onConfirm,
}: {
  project: Project | null;
  compat: Compatibility | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (message: string) => void;
}) {
  const [message, setMessage] = useState("");

  function handleOpenChange(next: boolean) {
    if (!next) setMessage("");
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Candidatar-se</DialogTitle>
          <DialogDescription>{project?.title}</DialogDescription>
        </DialogHeader>
        {compat && <CompatBadge percent={compat.percent} className="w-fit" />}
        <div className="flex flex-col gap-2">
          <Label htmlFor="apply-message">Mensagem (opcional)</Label>
          <Textarea
            id="apply-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Conte por que você se interessa por este projeto."
            rows={4}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onConfirm(message);
              setMessage("");
            }}
          >
            Enviar candidatura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
