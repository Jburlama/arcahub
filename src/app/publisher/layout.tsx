import { AppShell } from "@/components/app-shell";

export default function PublisherLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="publisher">{children}</AppShell>;
}
