import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Card } from "@/components/ui/Card/Card";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { driverFullName, dutyStatus, dutyStatusLabel, dutyStatusTone, vehicleLabel } from "@/lib/domain";
import { formatDateTime, formatTime } from "@/lib/format";
import type { Driver, Duty, Vehicle } from "@/lib/types";

export interface RouteDutiesPanelProps {
  duties: Duty[];
  drivers: Driver[];
  vehicles: Vehicle[];
}

const columns: TableColumn[] = [
  { key: "id", header: "Turno", mono: true },
  { key: "window", header: "Ventana horaria" },
  { key: "driver", header: "Conductor" },
  { key: "vehicle", header: "Vehículo" },
  { key: "status", header: "Estado" },
];

export function RouteDutiesPanel({ duties, drivers, vehicles }: RouteDutiesPanelProps) {
  if (duties.length === 0) {
    return (
      <Card title="Turnos asignados">
        <EmptyState
          title="Sin turnos asignados"
          description="Esta ruta todavía no tiene turnos programados."
        />
      </Card>
    );
  }

  const driversById = new Map(drivers.map((driver) => [driver.id, driver]));
  const vehiclesById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const rows = duties.map((duty) => {
    const driver = driversById.get(duty.driverId);
    const vehicle = vehiclesById.get(duty.vehicleId);
    return {
      id: duty.id,
      window: `${formatDateTime(duty.startAt)} – ${formatTime(duty.endAt)}`,
      driver: driver ? driverFullName(driver) : "Conductor no disponible",
      vehicle: vehicle ? vehicleLabel(vehicle) : "Vehículo no disponible",
      status: (
        <StatusPill
          label={dutyStatusLabel(dutyStatus(duty))}
          tone={dutyStatusTone(dutyStatus(duty))}
        />
      ),
    };
  });

  return <Card title="Turnos asignados"><Table caption="Turnos de la ruta" columns={columns} rows={rows} /></Card>;
}
