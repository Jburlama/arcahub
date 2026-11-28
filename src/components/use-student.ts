import { useSessionUser } from "@/lib/store";

export function useStudent() {
  const s = useSessionUser();
  return s?.role === "student" ? s.user : null;
}

export function usePublisher() {
  const s = useSessionUser();
  return s?.role === "publisher" ? s.user : null;
}
