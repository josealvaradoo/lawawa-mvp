"use client";

import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useAppState } from "@/hooks/useAppState";
import { PlateBadge } from "./PlateBadge";
import { VehicleAssignment } from "./VehicleAssignment";
import { VehicleCapacityBar } from "./VehicleCapacityBar";
import { VehicleDocumentation } from "./VehicleDocumentation";
import { VehicleStatusPill } from "./VehicleStatusPill";
import { VehicleTechnicalSheet } from "./VehicleTechnicalSheet";

export interface VehicleDetailViewProps {
  id: string;
}

const backLink =
  "inline-flex h-10 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-4 text-sm font-semibold text-text-primary hover:bg-surface-canvas";

export function VehicleDetailView({ id }: VehicleDetailViewProps) {
  const { vehicles, duties, drivers, routes } = useAppState();
  const vehicle = vehicles.find((item) => item.id === id);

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
          <Link href="/vehicles" className={backLink}>
            Volver a vehículos
          </Link>
        }
      />
      <div className="flex items-center gap-3">
        <PlateBadge plate={vehicle.plate} className="text-sm" />
        <VehicleStatusPill isActive={vehicle.isActive} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <VehicleTechnicalSheet vehicle={vehicle} />
        </div>
        <div className="flex flex-col gap-6">
          <VehicleCapacityBar vehicle={vehicle} />
          <VehicleDocumentation vehicle={vehicle} />
        </div>
      </div>
      <VehicleAssignment vehicleId={vehicle.id} duties={duties} drivers={drivers} routes={routes} />
    </div>
  );
}
