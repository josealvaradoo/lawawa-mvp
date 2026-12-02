"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { DutyForm } from "./DutyForm";

export interface DutyEditViewProps {
  id: string;
}

export function DutyEditView({ id }: DutyEditViewProps) {
  const router = useRouter();
  const detailHref = "/duties/" + id;

  return (
    <AppShell>
      <DutyForm
        id={id}
        onCancel={() => router.push(detailHref)}
        onSaved={() => router.push(detailHref)}
      />
    </AppShell>
  );
}
