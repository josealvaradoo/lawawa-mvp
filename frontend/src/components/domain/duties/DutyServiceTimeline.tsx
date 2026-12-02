import { Hint } from "@/components/ui/Hint/Hint";
import { Card } from "@/components/ui/Card/Card";
import { formatDate, formatDateTime, formatTime } from "@/lib/format";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyDurationMinutes, formatDutyDuration } from "./duty-view";

export interface DutyServiceTimelineProps {
  duty: DutyView;
}

export function DutyServiceTimeline({ duty }: DutyServiceTimelineProps) {
  return (
    <Card title="Ventana de servicio">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_12rem_minmax(0,1fr)] md:items-center">
        <div>
          <Hint>Inicio del servicio</Hint>
          <time dateTime={duty.startAt} className="mt-1 block font-wawa-mono text-sm font-semibold tabular-nums">
            {formatDateTime(duty.startAt)}
          </time>
          <span className="mt-1 block text-xs text-text-secondary tabular-nums">{formatDate(duty.startAt)}</span>
        </div>

        <div aria-hidden="true" className="h-px w-full bg-border-subtle" />

        <div className="md:text-right">
          <Hint>Fin del servicio</Hint>
          <time dateTime={duty.endAt} className="mt-1 block font-wawa-mono text-sm font-semibold tabular-nums">
            {formatDateTime(duty.endAt)}
          </time>
          <span className="mt-1 block text-xs text-text-secondary tabular-nums">{formatTime(duty.endAt)}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
        <Hint>Duración programada</Hint>
        <span className="font-wawa-mono text-sm font-semibold tabular-nums text-text-primary">
          {formatDutyDuration(dutyDurationMinutes(duty))}
        </span>
      </div>
    </Card>
  );
}
