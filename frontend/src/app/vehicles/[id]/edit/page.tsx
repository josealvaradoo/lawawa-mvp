import { Suspense } from "react";
import { VehicleFormView } from "@/components/domain/vehicles/VehicleFormView";
import { AppShell } from "@/components/layout/AppShell/AppShell";

interface VehicleEditPageProps {
  params: Promise<{ id: string }>;
}

async function VehicleEditContent({ params }: VehicleEditPageProps) {
  const { id } = await params;
  return (
    <AppShell>
      <VehicleFormView id={id} />
    </AppShell>
  );
}

export default function VehicleEditPage({ params }: VehicleEditPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando edición del vehículo…</p>}>
      <VehicleEditContent params={params} />
    </Suspense>
  );
}
