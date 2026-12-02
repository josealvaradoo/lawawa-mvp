import { Card } from "@/components/ui/Card/Card";
import { Heading } from "@/components/ui/Heading/Heading";
import { Hint } from "@/components/ui/Hint/Hint";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { formatDateTime } from "@/lib/format";
import type { Duty } from "@/lib/types";
import type { DutyCheck, DutyView } from "./duty-view";

export interface DutyValidationCardProps {
  duty: Duty;
  view: DutyView;
  checks: DutyCheck[];
  messages: string[];
}

export function DutyValidationCard({ duty, view, checks, messages }: DutyValidationCardProps) {
  const failingCount = checks.filter((check) => !check.ok).length;

  return (
    <Card title="Programación y validación">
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
          <dd className="mt-1 font-wawa-mono text-sm font-medium tabular-nums text-text-primary">{view.durationLabel}</dd>
        </div>
        <div>
          <dt><Hint>Estado operativo</Hint></dt>
          <dd className="mt-1"><StatusPill label={view.statusLabel} tone={view.statusTone} /></dd>
        </div>
      </dl>

      <div className="mt-6 border-t border-border-subtle pt-4">
        <Heading level={3}>Validación</Heading>
        {messages.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {messages.map((message) => (
              <li key={message} className="rounded-control bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text">
                {message}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusPill label="Sin conflictos de asignación" tone="active" />
            <Hint>Todos los recursos de este turno están disponibles.</Hint>
          </div>
        )}
        {failingCount > 0 ? <Hint className="mt-3">{failingCount} comprobaciones requieren atención.</Hint> : null}
      </div>
    </Card>
  );
}
