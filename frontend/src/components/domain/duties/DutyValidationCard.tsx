import { Card } from "@/components/ui/Card/Card";
import { Heading } from "@/components/ui/Heading/Heading";
import { Hint } from "@/components/ui/Hint/Hint";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { formatDateTime } from "@/lib/format";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyDurationMinutes, dutyStateLabel, dutyStateTone, formatDutyDuration } from "./duty-view";

export interface DutyValidationCardProps {
  duty: DutyView;
}

export function DutyValidationCard({ duty }: DutyValidationCardProps) {
  return (
    <Card title="Programación del turno">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt><Hint>Inicio</Hint></dt>
          <dd className="mt-1 font-wawa-mono text-sm font-medium tabular-nums text-text-primary">
            {formatDateTime(duty.startAt)}
          </dd>
        </div>
        <div>
          <dt><Hint>Fin</Hint></dt>
          <dd className="mt-1 font-wawa-mono text-sm font-medium tabular-nums text-text-primary">
            {formatDateTime(duty.endAt)}
          </dd>
        </div>
        <div>
          <dt><Hint>Duración</Hint></dt>
          <dd className="mt-1 font-wawa-mono text-sm font-medium tabular-nums text-text-primary">
            {formatDutyDuration(dutyDurationMinutes(duty))}
          </dd>
        </div>
        <div>
          <dt><Hint>Estado</Hint></dt>
          <dd className="mt-1"><StatusPill label={dutyStateLabel(duty)} tone={dutyStateTone(duty)} /></dd>
        </div>
      </dl>

      <div className="mt-6 border-t border-border-subtle pt-4">
        <Heading level={3}>Datos del turno</Heading>
        <Hint className="mt-3">
          Ruta {duty.routeName} · Conductor {duty.driverName} · Vehículo {duty.vehicleName}
        </Hint>
        <Hint className="mt-2">La disponibilidad y los solapamientos se validan en el servidor al guardar.</Hint>
      </div>
    </Card>
  );
}
