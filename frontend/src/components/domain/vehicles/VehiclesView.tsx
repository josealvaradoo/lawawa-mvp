"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useAllVehicles } from "@/hooks/vehicles/useVehicles";
import { VehicleKpiStrip } from "./VehicleKpiStrip";
import { VehicleTable } from "./VehicleTable";
import { VehicleToolbar } from "./VehicleToolbar";
import { vehicleLabel } from "./vehicle-presentation";
import type { VehicleStatusFilter } from "./vehicle-presentation";

const primaryLink =
  "inline-flex h-10 items-center justify-center rounded-control bg-brand-primary px-4 text-sm font-semibold text-text-on-brand hover:bg-brand-primary-hover";

const secondaryLink =
  "inline-flex h-10 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-4 text-sm font-semibold text-text-primary hover:bg-surface-canvas";

export function VehiclesView() {
  const { data: vehicles = [], isPending, isError, refetch } = useAllVehicles();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<VehicleStatusFilter>("all");

  const visibleVehicles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      const matchesStatus = status === "all" || (status === "active" ? vehicle.isActive : !vehicle.isActive);
      const searchable = [vehicle.name, vehicle.brand, vehicle.model, vehicle.plate, vehicle.color, vehicle.id, vehicleLabel(vehicle)]
        .join(" ")
        .toLowerCase();
      return matchesStatus && (needle.length === 0 || searchable.includes(needle));
    });
  }, [vehicles, query, status]);

  if (isPending) {
    return <FeedbackBanner tone="loading">Cargando vehículos…</FeedbackBanner>;
  }

  if (isError) {
    return (
      <FeedbackBanner tone="error" onRetry={() => void refetch()}>
        No se pudieron cargar los vehículos. Inténtalo de nuevo.
      </FeedbackBanner>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Vehículos"
        subtitle="Registro de flota, capacidad y estado operativo."
        action={
          <Link href="/vehicles/new" className={primaryLink}>
            Nuevo vehículo
          </Link>
        }
      />
      <VehicleKpiStrip vehicles={vehicles} />
      <VehicleToolbar query={query} onQueryChange={setQuery} status={status} onStatusChange={setStatus} />
      {visibleVehicles.length > 0 ? (
        <VehicleTable vehicles={visibleVehicles} />
      ) : (
        <EmptyState
          title="Sin vehículos para mostrar"
          description="Ajusta la búsqueda o el filtro para ver resultados de la flota."
          action={
            <Link href="/vehicles/new" className={secondaryLink}>
              Registrar vehículo
            </Link>
          }
        />
      )}
    </div>
  );
}
