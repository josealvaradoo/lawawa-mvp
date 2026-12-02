import { Avatar } from "@/components/ui/Avatar/Avatar";
import { Badge } from "@/components/ui/Badge/Badge";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import type { Duty } from "@/lib/types";
import type { DutyView } from "./duty-view";

export interface DutyAssignmentCardProps {
  duty: Duty;
  view: DutyView;
}

export function DutyAssignmentCard({ duty, view }: DutyAssignmentCardProps) {
  return (
    <Card title="Asignación del turno">
      <div className="space-y-5">
        <div>
          <Hint>Ruta asignada</Hint>
          <Paragraph tone="primary" className="mt-1 font-semibold">{view.routeName}</Paragraph>
          <span className="mt-1 block font-wawa-mono text-xs text-text-secondary">{duty.routeId}</span>
        </div>

        <div className="flex items-center gap-3">
          <Avatar initials={view.driverInitials} name={view.driverName} size="sm" />
          <div>
            <Hint>Conductor</Hint>
            <Paragraph tone="primary" className="font-semibold">{view.driverName}</Paragraph>
          </div>
        </div>

        <div>
          <Hint>Vehículo asignado</Hint>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Paragraph tone="primary" className="font-semibold">{view.vehicleName}</Paragraph>
            <Badge tone="brand" className="font-wawa-mono tabular-nums">{view.vehiclePlate}</Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}
