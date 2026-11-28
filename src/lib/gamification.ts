import type { Application, Interaction, Project, Student } from "./types";

export const XP = {
  apply: 50,
  save: 10,
  approved: 100,
  completeProfile: 30,
} as const;

const LEVELS = [
  { min: 0, name: "Explorador" },
  { min: 100, name: "Cientista Júnior" },
  { min: 250, name: "Pesquisador" },
  { min: 500, name: "Pesquisador Sênior" },
  { min: 1000, name: "Mestre" },
];

export type Seal = {
  id: string;
  emoji: string;
  title: string;
  hint: string;
  earned: boolean;
};

export type Progress = {
  xp: number;
  level: number;
  levelName: string;
  floor: number;
  ceiling: number | null;
  percent: number;
  seals: Seal[];
};

export function getProgress(
  student: Student,
  data: { applications: Application[]; interactions: Interaction[]; projects: Project[] },
): Progress {
  const apps = data.applications.filter((a) => a.studentId === student.id);
  const mine = data.interactions.filter((i) => i.studentId === student.id);
  const saved = mine.filter((i) => i.type === "saved").length;
  const approved = apps.filter((a) => a.status === "approved").length;
  const profileDone = student.skills.length + student.interests.length >= 3;
  const areas = new Set(
    apps
      .map((a) => data.projects.find((p) => p.id === a.projectId)?.area)
      .filter((a): a is string => !!a),
  );

  const xp =
    apps.length * XP.apply +
    saved * XP.save +
    approved * XP.approved +
    (profileDone ? XP.completeProfile : 0);

  let level = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.min) level = i;
  });
  const floor = LEVELS[level].min;
  const ceiling = LEVELS[level + 1]?.min ?? null;
  const percent = ceiling === null ? 100 : Math.round(((xp - floor) / (ceiling - floor)) * 100);

  const seals: Seal[] = [
    {
      id: "first-step",
      emoji: "🏅",
      title: "Primeiro Passo",
      hint: "Envie sua primeira candidatura",
      earned: apps.length >= 1,
    },
    {
      id: "explorer",
      emoji: "📘",
      title: "Curioso",
      hint: "Avalie 5 projetos",
      earned: mine.length >= 5,
    },
    {
      id: "approved",
      emoji: "🛡️",
      title: "Aprovado",
      hint: "Tenha uma candidatura aprovada",
      earned: approved >= 1,
    },
    {
      id: "multidisciplinary",
      emoji: "🌐",
      title: "Multidisciplinar",
      hint: "Candidate-se em 3 áreas diferentes",
      earned: areas.size >= 3,
    },
  ];

  return {
    xp,
    level: level + 1,
    levelName: LEVELS[level].name,
    floor,
    ceiling,
    percent,
    seals,
  };
}
