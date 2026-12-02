"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { DutyForm } from "@/components/domain/duties/DutyForm";

export default function NewDutyPage() {
  const router = useRouter();

  return (
    <AppShell>
      <DutyForm
        onCancel={() => router.push("/duties")}
        onSaved={() => router.push("/duties")}
      />
    </AppShell>
  );
}
