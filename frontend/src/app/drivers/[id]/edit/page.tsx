import { Suspense } from "react";
import { DriverFormView } from "@/components/domain/drivers/DriverFormView";
import { AppShell } from "@/components/layout/AppShell/AppShell";

export interface DriverEditPageProps {
  params: Promise<{ id: string }>;
}

async function DriverEditContent({ params }: DriverEditPageProps) {
  const { id } = await params;
  return (
    <AppShell>
      <DriverFormView id={id} />
    </AppShell>
  );
}

export default function DriverEditPage({ params }: DriverEditPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando datos del conductor…</p>}>
      <DriverEditContent params={params} />
    </Suspense>
  );
}
