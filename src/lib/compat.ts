import type { Project, Student } from "./types";

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

export type Compatibility = {
  percent: number;
  matched: string[];
  missing: string[];
};

export function getCompatibility(student: Student, project: Project): Compatibility {
  const have = new Set([...student.skills, ...student.interests].map(norm));
  const matched = project.requirements.filter((r) => have.has(norm(r)));
  const missing = project.requirements.filter((r) => !have.has(norm(r)));
  const percent =
    project.requirements.length === 0
      ? 100
      : Math.round((matched.length / project.requirements.length) * 100);
  return { percent, matched, missing };
}

/** Ordering score: compatibility first, then same area and same state. */
export function rankScore(student: Student, project: Project): number {
  let score = getCompatibility(student, project).percent;
  if (norm(student.area) === norm(project.area)) score += 20;
  if (project.remote || student.uf === project.uf) score += 10;
  return score;
}
