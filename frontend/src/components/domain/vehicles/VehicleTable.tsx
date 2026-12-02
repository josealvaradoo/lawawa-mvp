import Link from "next/link";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { Avatar } from "@/components/ui/Avatar/Avatar";
import { Hint } from "@/components/ui/Hint/Hint";
import { vehicleLabel } from "@/lib/domain";
import { formatNumber } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { PlateBadge } from "./PlateBadge";
import { VehicleStatusPill } from "./VehicleStatusPill";
import { vehicleInitials, vehicleType } from "./vehicle-presentation";

export interface VehicleTableProps {
  vehicles: Vehicle[];
}

const columns: TableColumn[] = [
  { key: "vehicle", header: "Vehículo" },
  { key: "plate", header: "Placa", mono: true },
  { key: "makeModel", header: "Marca / modelo" },
  { key: "type", header: "Tipo" },
  { key: "capacity", header: "Capacidad", align: "right" },
  { key: "status", header: "Estado" },
  { key: "actions", header: "Acciones", align: "right" },
];

export function VehicleTable({ vehicles }: VehicleTableProps) {
  const rows = vehicles.map((vehicle) => ({
    vehicle: (
      <div className="flex items-center gap-3">
        <Avatar initials={vehicleInitials(vehicle)} name={vehicle.name} size="sm" />
        <div>
          <p className="font-semibold text-text-primary">{vehicle.name}</p>
          <Hint>{vehicle.id}</Hint>
        </div>
      </div>
    ),
    plate: <PlateBadge plate={vehicle.plate} />,
    makeModel: (
      <div>
        <p className="text-text-primary">{vehicleLabel(vehicle)}</p>
        <Hint>{vehicle.color}</Hint>
      </div>
    ),
    type: <span className="text-text-secondary">{vehicleType(vehicle)}</span>,
    capacity: <span className="tabular-nums text-text-primary">{formatNumber(vehicle.maxPassengers)} pax</span>,
    status: <VehicleStatusPill isActive={vehicle.isActive} />,
    actions: (
      <Link
        href={`/vehicles/${vehicle.id}`}
        aria-label={`Ver detalle de ${vehicle.name}`}
        className="font-semibold text-brand-primary hover:text-brand-primary-hover"
      >
        Ver detalle
      </Link>
    ),
  }));

  return <Table caption="Listado de vehículos" columns={columns} rows={rows} />;
}
