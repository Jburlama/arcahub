export type Role = "student" | "publisher";

export type Student = {
  id: string;
  name: string;
  area: string;
  city: string;
  uf: string;
  skills: string[];
  interests: string[];
  bio: string;
  /** Escola, curso ou instituição de ensino. */
  school?: string;
  contact?: string;
  link?: string;
};

export type PublisherKind = "professor" | "instituicao";

export const PUBLISHER_KIND_LABEL: Record<PublisherKind, string> = {
  professor: "Professor",
  instituicao: "Instituição",
};

export type Publisher = {
  id: string;
  name: string;
  kind: PublisherKind;
  organization: string;
  about?: string;
  website?: string;
  city?: string;
  uf?: string;
  contact?: string;
};

export type ProjectStatus = "open" | "closed";

export type Project = {
  id: string;
  publisherId: string;
  title: string;
  description: string;
  area: string;
  city: string;
  uf: string;
  remote: boolean;
  requirements: string[];
  /** Optional illustration shown on the card banner. */
  image?: string;
  slots: number;
  status: ProjectStatus;
  createdAt: number;
};

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type Application = {
  id: string;
  projectId: string;
  studentId: string;
  message: string;
  status: ApplicationStatus;
  createdAt: number;
};

export type InteractionType = "dismissed" | "saved" | "applied";

export type Interaction = {
  studentId: string;
  projectId: string;
  type: InteractionType;
  createdAt: number;
};

export type Session = { role: Role; userId: string } | null;

export type AppState = {
  students: Student[];
  publishers: Publisher[];
  projects: Project[];
  applications: Application[];
  interactions: Interaction[];
  session: Session;
};
