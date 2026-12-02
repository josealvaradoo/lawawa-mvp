import { Card } from "@/components/ui/Card/Card";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import type { DutyCheck } from "./duty-view";

export interface DutyComplianceStripProps {
  checks: DutyCheck[];
}

export function DutyComplianceStrip({ checks }: DutyComplianceStripProps) {
  return (
    <Card title="Cumplimiento operativo" aria-label="Cumplimiento operativo">
      <div className="flex flex-wrap gap-2">
        {checks.map((check) => (
          <StatusPill
            key={check.label}
            label={check.label + ": " + (check.ok ? "Cumple" : "Revisar")}
            tone={check.ok ? "active" : "incident"}
          />
        ))}
      </div>
    </Card>
  );
}
