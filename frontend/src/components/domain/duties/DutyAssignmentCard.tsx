import { Badge } from "@/components/ui/Badge/Badge";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import type { DutyView } from "@/lib/duty/duty.type";

export interface DutyAssignmentCardProps {
  duty: DutyView;
}

export function DutyAssignmentCard({ duty }: DutyAssignmentCardProps) {
  return (
    <Card title="Asignación del turno">
      <div className="space-y-5">
        <div>
          <Hint>Ruta asignada</Hint>
          <Badge tone="brand" className="mt-1">{duty.routeName}</Badge>
        </div>

        <div>
          <Hint>Conductor</Hint>
          <Paragraph tone="primary" className="mt-1 text-sm">{duty.driverName}</Paragraph>
        </div>

        <div>
          <Hint>Vehículo asignado</Hint>
          <Badge tone="brand" className="mt-1">{duty.vehicleName}</Badge>
        </div>
      </div>
    </Card>
  );
}
