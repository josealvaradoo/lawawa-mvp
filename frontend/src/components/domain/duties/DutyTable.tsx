import Link from "next/link";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { formatDate, formatTime } from "@/lib/format";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyStateLabel, dutyStateTone } from "./duty-view";

export interface DutyTableProps {
  duties: DutyView[];
}

const columns: TableColumn[] = [
  { key: "id", header: "ID", mono: true },
  { key: "departure", header: "Fecha y salida" },
  { key: "route", header: "Ruta" },
  { key: "driver", header: "Conductor" },
  { key: "vehicle", header: "Vehículo" },
  { key: "status", header: "Estado" },
  { key: "actions", header: "Acciones", align: "right" },
];

export function DutyTable({ duties }: DutyTableProps) {
  const rows = duties.map((duty) => ({
    id: duty.id,
    departure: (
      <div>
        <span className="tabular-nums">{formatDate(duty.startAt)}</span>
        <span className="mt-1 block text-xs text-text-secondary tabular-nums">
          Salida {formatTime(duty.startAt)} · Llegada {formatTime(duty.endAt)}
        </span>
      </div>
    ),
    route: <span className="font-wawa-mono text-xs">{duty.routeId}</span>,
    driver: <span className="font-wawa-mono text-xs">{duty.driverId}</span>,
    vehicle: <span className="font-wawa-mono text-xs">{duty.vehicleId}</span>,
    status: <StatusPill label={dutyStateLabel(duty)} tone={dutyStateTone(duty)} />,
    actions: (
      <Link
        href={"/duties/" + duty.id}
        className="text-sm font-semibold text-brand-primary hover:text-brand-primary-hover"
      >
        Ver detalle
      </Link>
    ),
  }));

  return <Table caption="Listado de turnos programados" columns={columns} rows={rows} />;
}
