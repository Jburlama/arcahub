"use client";

import { Discover } from "@/components/discover";
import { useStudent } from "@/components/use-student";

export default function DiscoverPage() {
  const student = useStudent();
  if (!student) return null;
  return <Discover student={student} />;
}
