"use client";

import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useVehicle } from "@/hooks/vehicles/useVehicles";
import { PlateBadge } from "./PlateBadge";
import { VehicleAssignment } from "./VehicleAssignment";
import { VehicleCapacityBar } from "./VehicleCapacityBar";
import { VehicleDocumentation } from "./VehicleDocumentation";
import { Vehicle3DPreview } from "./Vehicle3DPreview";
import { VehicleStatusPill } from "./VehicleStatusPill";
import { VehicleTechnicalSheet } from "./VehicleTechnicalSheet";

export interface VehicleDetailViewProps {
  id: string;
}

const backLink =
  "inline-flex h-10 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-4 text-sm font-semibold text-text-primary hover:bg-surface-canvas";

const editLink =
  "inline-flex h-10 items-center justify-center rounded-control bg-brand-primary px-4 text-sm font-semibold text-text-on-brand hover:bg-brand-primary-hover";

export function VehicleDetailView({ id }: VehicleDetailViewProps) {
  const { data: vehicle, isPending, isError } = useVehicle(id);

  if (isPending) {
    return (
      <p role="status" className="p-8 text-sm text-text-secondary">
        Cargando vehículo…
      </p>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="p-8 text-sm text-status-incident-text">
        No se pudo cargar el vehículo.
      </p>
    );
  }

  if (!vehicle) {
    return (
      <EmptyState
        title="Vehículo no encontrado"
        description="El vehículo solicitado no está en el registro de la flota."
        action={
          <Link href="/vehicles" className={backLink}>
            Volver a vehículos
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={vehicle.name}
        subtitle="Detalle operativo del vehículo registrado."
        action={
          <div className="flex items-center gap-3">
            <Link href={`/vehicles/${vehicle.id}/edit`} className={editLink}>
              Editar vehículo
            </Link>
            <Link href="/vehicles" className={backLink}>
              Volver a vehículos
            </Link>
          </div>
        }
      />
      <div className="flex items-center gap-3">
        <PlateBadge plate={vehicle.plate} className="text-sm" />
        <VehicleStatusPill isActive={vehicle.isActive} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col xl:col-span-2 gap-6">
          <VehicleTechnicalSheet vehicle={vehicle} />
          <VehicleAssignment vehicleId={vehicle.id} />
        </div>
        <div className="flex flex-col gap-6">
          <VehicleCapacityBar vehicle={vehicle} />
          <VehicleDocumentation vehicle={vehicle} />
          <Vehicle3DPreview plate={vehicle.plate} />
        </div>
      </div>
    </div>
  );
}
