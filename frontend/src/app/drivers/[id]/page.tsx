import { Suspense } from "react";
import { DriverDetailView } from "@/components/domain/drivers/DriverDetailView";
import { AppShell } from "@/components/layout/AppShell/AppShell";

export interface DriverDetailPageProps {
  params: Promise<{ id: string }>;
}

async function DriverDetailContent({ params }: DriverDetailPageProps) {
  const { id } = await params;
  return (
    <AppShell>
      <DriverDetailView driverId={id} />
    </AppShell>
  );
}

export default function DriverDetailPage({ params }: DriverDetailPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando detalle del conductor…</p>}>
      <DriverDetailContent params={params} />
    </Suspense>
  );
}
