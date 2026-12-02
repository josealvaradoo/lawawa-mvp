import Link from "next/link";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { formatDate, formatTime } from "@/lib/format";
import type { Duty } from "@/lib/types";
import { describeDuty, type DutyCatalog } from "./duty-view";

export interface DutyTableProps extends DutyCatalog {
  duties: Duty[];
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

export function DutyTable({ duties, drivers, vehicles, routes }: DutyTableProps) {
  const catalog: DutyCatalog = { drivers, vehicles, routes };
  const rows = duties.map((duty) => {
    const view = describeDuty(duty, catalog);
    return {
      id: duty.id,
      departure: (
        <div>
          <span className="tabular-nums">{formatDate(duty.startAt)}</span>
          <span className="mt-1 block text-xs text-text-secondary tabular-nums">
            Salida {formatTime(duty.startAt)} · Llegada {formatTime(duty.endAt)}
          </span>
        </div>
      ),
      route: view.routeName,
      driver: view.driverName,
      vehicle: (
        <div>
          <span>{view.vehicleName}</span>
          <span className="mt-1 block font-wawa-mono text-xs text-text-secondary tabular-nums">{view.vehiclePlate}</span>
        </div>
      ),
      status: <StatusPill label={view.statusLabel} tone={view.statusTone} />,
      actions: (
        <Link
          href={"/duties/" + duty.id}
          className="text-sm font-semibold text-brand-primary hover:text-brand-primary-hover"
        >
          Ver detalle
        </Link>
      ),
    };
  });

  return <Table caption="Listado de turnos programados" columns={columns} rows={rows} />;
}
