"use client";

import { useSyncExternalStore } from "react";
import { PUBLISHERS, SEED_PROJECTS, SEED_STATE, STUDENTS } from "./seed";
import type {
  AppState,
  ApplicationStatus,
  InteractionType,
  Project,
  Publisher,
  Role,
  Student,
} from "./types";

const KEY = "arcahub:v2";

let state: AppState | null = null;
const listeners = new Set<() => void>();

/** Fills in data added to the sample content after it was first saved. */
function withSeedImages(s: AppState): AppState {
  return {
    ...s,
    projects: s.projects.map((p) =>
      p.image ? p : { ...p, image: SEED_PROJECTS.find((x) => x.id === p.id)?.image },
    ),
    // Sample profiles saved before the new profile fields existed get them filled in.
    students: s.students.map((u) => {
      const seed = STUDENTS.find((x) => x.id === u.id);
      return seed ? { ...seed, ...u, school: u.school ?? seed.school, contact: u.contact ?? seed.contact, link: u.link ?? seed.link } : u;
    }),
    publishers: s.publishers.map((u) => {
      // "empresa" was renamed to "instituicao".
      if ((u.kind as string) === "empresa") u = { ...u, kind: "instituicao" };
      const seed = PUBLISHERS.find((x) => x.id === u.id);
      return seed
        ? { ...seed, ...u, about: u.about ?? seed.about, website: u.website ?? seed.website, city: u.city ?? seed.city, uf: u.uf ?? seed.uf, contact: u.contact ?? seed.contact }
        : u;
    }),
  };
}

function load(): AppState {
  if (state) return state;
  try {
    const raw = window.localStorage.getItem(KEY);
    state = raw ? withSeedImages(JSON.parse(raw) as AppState) : SEED_STATE;
  } catch {
    state = SEED_STATE;
  }
  return state;
}

function commit(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: keep the in-memory state
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, load, () => SEED_STATE);
}

const noopSubscribe = () => () => {};
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const uid = (prefix: string) =>
  `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const actions = {
  login(role: Role, userId: string) {
    commit({ ...load(), session: { role, userId } });
  },
  logout() {
    commit({ ...load(), session: null });
  },
  reset() {
    const s = load();
    commit({
      ...SEED_STATE,
      students: s.students,
      publishers: s.publishers,
      session: s.session,
    });
  },

  /** Creates a profile and signs in as it. */
  createStudent(input: Omit<Student, "id" | "bio">): Student {
    const student: Student = { ...input, id: uid("u"), bio: "" };
    const s = load();
    commit({
      ...s,
      students: [...s.students, student],
      session: { role: "student", userId: student.id },
    });
    return student;
  },
  updateStudent(studentId: string, patch: Partial<Omit<Student, "id">>) {
    const s = load();
    commit({
      ...s,
      students: s.students.map((u) => (u.id === studentId ? { ...u, ...patch } : u)),
    });
  },
  updatePublisher(publisherId: string, patch: Partial<Omit<Publisher, "id">>) {
    const s = load();
    commit({
      ...s,
      publishers: s.publishers.map((u) => (u.id === publisherId ? { ...u, ...patch } : u)),
    });
  },

  /** Removes a student and everything tied to them. */
  deleteStudent(studentId: string) {
    const s = load();
    commit({
      ...s,
      students: s.students.filter((u) => u.id !== studentId),
      applications: s.applications.filter((a) => a.studentId !== studentId),
      interactions: s.interactions.filter((i) => i.studentId !== studentId),
      session: s.session?.userId === studentId ? null : s.session,
    });
  },
  /** Removes a publisher, their projects, and the applications to those projects. */
  deletePublisher(publisherId: string) {
    const s = load();
    const removed = new Set(
      s.projects.filter((p) => p.publisherId === publisherId).map((p) => p.id),
    );
    commit({
      ...s,
      publishers: s.publishers.filter((u) => u.id !== publisherId),
      projects: s.projects.filter((p) => !removed.has(p.id)),
      applications: s.applications.filter((a) => !removed.has(a.projectId)),
      interactions: s.interactions.filter((i) => !removed.has(i.projectId)),
      session: s.session?.userId === publisherId ? null : s.session,
    });
  },
  createPublisher(input: Omit<Publisher, "id">): Publisher {
    const publisher: Publisher = { ...input, id: uid("u") };
    const s = load();
    commit({
      ...s,
      publishers: [...s.publishers, publisher],
      session: { role: "publisher", userId: publisher.id },
    });
    return publisher;
  },

  createProject(
    input: Omit<Project, "id" | "status" | "createdAt">,
  ): Project {
    const project: Project = {
      ...input,
      id: uid("pr"),
      status: "open",
      createdAt: Date.now(),
    };
    const s = load();
    commit({ ...s, projects: [project, ...s.projects] });
    return project;
  },
  closeProject(projectId: string) {
    const s = load();
    commit({
      ...s,
      projects: s.projects.map((p) =>
        p.id === projectId ? { ...p, status: "closed" } : p,
      ),
    });
  },
  decide(applicationId: string, status: Exclude<ApplicationStatus, "pending">) {
    const s = load();
    commit({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId ? { ...a, status } : a,
      ),
    });
  },

  /** Records dismissed/saved. Replaces any previous non-applied interaction. */
  interact(
    studentId: string,
    projectId: string,
    type: Exclude<InteractionType, "applied">,
  ) {
    const s = load();
    commit({
      ...s,
      interactions: [
        ...s.interactions.filter(
          (i) => !(i.studentId === studentId && i.projectId === projectId),
        ),
        { studentId, projectId, type, createdAt: Date.now() },
      ],
    });
  },
  apply(studentId: string, projectId: string, message: string) {
    const s = load();
    if (
      s.applications.some(
        (a) => a.studentId === studentId && a.projectId === projectId,
      )
    )
      return;
    const now = Date.now();
    commit({
      ...s,
      applications: [
        ...s.applications,
        {
          id: uid("a"),
          projectId,
          studentId,
          message: message.trim(),
          status: "pending",
          createdAt: now,
        },
      ],
      interactions: [
        ...s.interactions.filter(
          (i) => !(i.studentId === studentId && i.projectId === projectId),
        ),
        { studentId, projectId, type: "applied", createdAt: now },
      ],
    });
  },
  /** Reverts the student's last interaction. Returns false if it cannot be undone. */
  undo(studentId: string): boolean {
    const s = load();
    const mine = s.interactions
      .filter((i) => i.studentId === studentId)
      .sort((a, b) => b.createdAt - a.createdAt);
    const last = mine[0];
    if (!last) return false;
    let applications = s.applications;
    if (last.type === "applied") {
      const app = s.applications.find(
        (a) => a.studentId === studentId && a.projectId === last.projectId,
      );
      if (app && app.status !== "pending") return false;
      applications = s.applications.filter((a) => a !== app);
    }
    commit({
      ...s,
      applications,
      interactions: s.interactions.filter((i) => i !== last),
    });
    return true;
  },
};

export function useSessionUser() {
  const s = useAppState();
  const session = s.session;
  if (!session) return null;
  if (session.role === "student") {
    const user = s.students.find((u) => u.id === session.userId);
    return user ? ({ role: "student", user } as const) : null;
  }
  const user = s.publishers.find((u) => u.id === session.userId);
  return user ? ({ role: "publisher", user } as const) : null;
}
