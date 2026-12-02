import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell/AppShell";

export interface RoutesLayoutProps {
  children: ReactNode;
}

export default function RoutesLayout({ children }: RoutesLayoutProps) {
  return <AppShell>{children}</AppShell>;
}
