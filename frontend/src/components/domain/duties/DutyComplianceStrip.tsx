import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyStateLabel, dutyStateTone } from "./duty-view";

export interface DutyComplianceStripProps {
  duty: DutyView;
}

export function DutyComplianceStrip({ duty }: DutyComplianceStripProps) {
  return (
    <Card title="Estado del turno" aria-label="Estado del turno">
      <div className="flex flex-wrap gap-2">
        <StatusPill label={dutyStateLabel(duty)} tone={dutyStateTone(duty)} />
        <StatusPill label="Ventana registrada" tone="info" />
      </div>
      <Hint className="mt-3">Los horarios y la disponibilidad mostrados provienen del servicio.</Hint>
    </Card>
  );
}
