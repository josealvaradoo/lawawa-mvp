import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { VehicleDetailView } from "@/components/domain/vehicles/VehicleDetailView";

interface VehicleDetailPageProps {
  params: Promise<{ id: string }>;
}

async function VehicleDetailContent({ params }: VehicleDetailPageProps) {
  const { id } = await params;
  return (
    <AppShell>
      <VehicleDetailView id={id} />
    </AppShell>
  );
}

export default function VehicleDetailPage({ params }: VehicleDetailPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando detalle del vehículo…</p>}>
      <VehicleDetailContent params={params} />
    </Suspense>
  );
}
