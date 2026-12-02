import Link from "next/link";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Badge } from "@/components/ui/Badge/Badge";
import { formatDate, formatTime } from "@/lib/format";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyConflictInstructions, dutyConflictLabel, findDutyConflicts } from "./duty-conflicts";
import { dutyStateLabel, dutyStateTone } from "./duty-view";

export interface DutyTableProps {
  duties: DutyView[];
  allDuties?: DutyView[];
}

const columns: TableColumn[] = [
  { key: "departure", header: "Fecha y salida" },
  { key: "route", header: "Ruta" },
  { key: "driver", header: "Conductor" },
  { key: "vehicle", header: "Vehículo" },
  { key: "status", header: "Estado" },
  { key: "actions", header: "Acciones", align: "right" },
];

export function DutyTable({ duties, allDuties = duties }: DutyTableProps) {
  const rows = duties.map((duty) => {
    const conflicts = findDutyConflicts(allDuties, duty);
    const conflictBadges = conflicts.map((conflict) => {
      const label = dutyConflictLabel(conflict);
      const instruction = dutyConflictInstructions(conflict);
      return (
        <Badge
          key={`${conflict.resource}-${conflict.duty.id}`}
          tone="incident"
          title={instruction}
          aria-label={`${label}. ${instruction}`}
        >
          {label}
        </Badge>
      );
    });

    return {
      departure: (
        <div>
          <span className="tabular-nums">{formatDate(duty.startAt)}</span>
          <span className="mt-1 block text-xs text-text-secondary tabular-nums">
            Salida {formatTime(duty.startAt)} · Llegada {formatTime(duty.endAt)}
          </span>
        </div>
      ),
      route: <span className="text-sm text-text-primary">{duty.routeName}</span>,
      driver: <span className="text-sm text-text-primary">{duty.driverName}</span>,
      vehicle: <span className="text-sm text-text-primary">{duty.vehicleName}</span>,
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label={dutyStateLabel(duty)} tone={dutyStateTone(duty)} />
          {conflictBadges}
        </div>
      ),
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
