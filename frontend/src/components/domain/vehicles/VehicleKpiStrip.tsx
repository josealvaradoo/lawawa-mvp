import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { formatNumber } from "@/lib/format";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";

export interface VehicleKpiStripProps {
  vehicles: VehicleView[];
}

export function VehicleKpiStrip({ vehicles }: VehicleKpiStripProps) {
  const active = vehicles.filter((vehicle) => vehicle.isActive).length;
  const inactive = vehicles.length - active;
  const capacity = vehicles.reduce((total, vehicle) => total + vehicle.maxPassengers, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Vehículos registrados" value={formatNumber(vehicles.length)} foot="En el inventario de flota" />
      <KpiCard label="En operación" value={formatNumber(active)} foot="Disponibles para asignar" tone="active" />
      <KpiCard label="Capacidad total" value={formatNumber(capacity)} foot="Plazas declaradas" tone="brand" />
      <KpiCard label="Fuera de servicio" value={formatNumber(inactive)} foot="Requieren revisión" tone="pending" />
    </div>
  );
}
