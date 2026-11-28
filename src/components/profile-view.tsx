"use client";

import Link from "next/link";
import { Building2, FlaskConical, GraduationCap, Globe, Mail, MapPin, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { areaStyle, toSafeUrl } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { PUBLISHER_KIND_LABEL, type Publisher, type Student } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar } from "./brand";
import { Block } from "./project-detail";

function Header({
  name,
  subtitle,
  seed,
  chips,
}: {
  name: string;
  subtitle: string;
  seed: string;
  chips?: React.ReactNode;
}) {
  const style = areaStyle(seed);
  return (
    <div
      className={cn(
        "relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-white",
        style.gradient,
      )}
    >
      <span aria-hidden className="absolute -right-2 -bottom-6 text-8xl opacity-25 select-none">
        {style.emoji}
      </span>
      <Avatar name={name} className="relative size-16 shrink-0 rounded-3xl" />
      <div className="relative min-w-0">
        <h3 className="text-lg leading-tight font-extrabold">{name}</h3>
        <p className="text-xs font-medium text-white/85">{subtitle}</p>
        {chips && <div className="mt-2 flex flex-wrap gap-1">{chips}</div>}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-sky-500" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
    >
      {label}
    </a>
  );
}

function RemovableTag({
  label,
  variant,
  onRemove,
}: {
  label: string;
  variant?: "secondary";
  onRemove?: () => void;
}) {
  return (
    <Badge variant={variant} className={onRemove ? "gap-1" : undefined}>
      {label}
      {onRemove && (
        <button type="button" aria-label={`Remover ${label}`} onClick={onRemove}>
          <X className="size-3" />
        </button>
      )}
    </Badge>
  );
}

export function StudentProfileView({
  student,
  onRemoveSkill,
  onRemoveInterest,
}: {
  student: Student;
  /** When set, skills/interests get a remove button (used while editing the profile). */
  onRemoveSkill?: (tag: string) => void;
  onRemoveInterest?: (tag: string) => void;
}) {
  const link = toSafeUrl(student.link);
  return (
    <div className="flex flex-col gap-3.5">
      <Header
        name={student.name}
        seed={student.area}
        subtitle={`${student.area} · ${student.city}/${student.uf}`}
        chips={
          student.school ? (
            <span className="rounded-full bg-slate-950/40 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md">
              {student.school}
            </span>
          ) : undefined
        }
      />

      <Block icon={Sparkles} title="Sobre">
        {student.bio ? (
          <p className="text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
            {student.bio}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Este estudante ainda não escreveu uma apresentação.</p>
        )}
      </Block>

      {(student.skills.length > 0 || student.interests.length > 0) && (
        <Block icon={FlaskConical} title="Habilidades e interesses" tone="emerald">
          <div className="flex flex-col gap-2">
            {student.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {student.skills.map((t) => (
                  <RemovableTag
                    key={t}
                    label={t}
                    onRemove={onRemoveSkill && (() => onRemoveSkill(t))}
                  />
                ))}
              </div>
            )}
            {student.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {student.interests.map((t) => (
                  <RemovableTag
                    key={t}
                    label={t}
                    variant="secondary"
                    onRemove={onRemoveInterest && (() => onRemoveInterest(t))}
                  />
                ))}
              </div>
            )}
          </div>
        </Block>
      )}

      {(student.contact || link) && (
        <Block icon={Mail} title="Contato">
          <ul className="space-y-1.5">
            {student.contact && <InfoRow icon={Mail}>{student.contact}</InfoRow>}
            {link && (
              <InfoRow icon={Globe}>
                <ExternalLink href={link} label={link.replace(/^https?:\/\//, "")} />
              </InfoRow>
            )}
          </ul>
        </Block>
      )}
    </div>
  );
}

export function InstitutionProfileView({
  publisher,
  projectHref,
}: {
  publisher: Publisher;
  /** When set, each project in the list links to its page. */
  projectHref?: (id: string) => string;
}) {
  const { projects } = useAppState();
  const mine = projects.filter((p) => p.publisherId === publisher.id);
  const open = mine.filter((p) => p.status === "open");
  const site = toSafeUrl(publisher.website);
  const place = [publisher.city, publisher.uf].filter(Boolean).join("/");

  return (
    <div className="flex flex-col gap-3.5">
      <Header
        name={publisher.organization}
        seed={publisher.organization}
        subtitle={`${PUBLISHER_KIND_LABEL[publisher.kind]} · ${publisher.name}`}
        chips={
          place ? (
            <span className="rounded-full bg-slate-950/40 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md">
              {place}
            </span>
          ) : undefined
        }
      />

      <Block icon={Building2} title="Sobre a instituição">
        {publisher.about ? (
          <p className="text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
            {publisher.about}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Esta instituição ainda não escreveu uma apresentação.
          </p>
        )}
      </Block>

      <Block icon={GraduationCap} title="Vagas" tone="emerald">
        {mine.length === 0 ? (
          <p className="text-xs text-muted-foreground">Nenhuma vaga publicada.</p>
        ) : (
          <>
            <p className="mb-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {open.length} {open.length === 1 ? "vaga aberta" : "vagas abertas"}
              {mine.length > open.length && ` · ${mine.length} no total`}
            </p>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {mine.map((p) => (
                <li key={p.id} className="flex items-start gap-2">
                  <span
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-full",
                      p.status === "open" ? "bg-emerald-500" : "bg-slate-400",
                    )}
                  />
                  {projectHref ? (
                    <Link
                      href={projectHref(p.id)}
                      className={cn(
                        "font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400",
                        p.status === "closed" && "text-muted-foreground dark:text-muted-foreground",
                      )}
                    >
                      {p.title}
                    </Link>
                  ) : (
                    <span className={cn(p.status === "closed" && "text-muted-foreground")}>
                      {p.title}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Block>

      {(site || publisher.contact || place) && (
        <Block icon={Mail} title="Contato">
          <ul className="space-y-1.5">
            {place && <InfoRow icon={MapPin}>{place}</InfoRow>}
            {publisher.contact && <InfoRow icon={Mail}>{publisher.contact}</InfoRow>}
            {site && (
              <InfoRow icon={Globe}>
                <ExternalLink href={site} label={site.replace(/^https?:\/\//, "")} />
              </InfoRow>
            )}
          </ul>
        </Block>
      )}
    </div>
  );
}

export function ProfileDialog({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] gap-3 overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">Perfil</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
