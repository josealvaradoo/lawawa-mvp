import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { driverFullName, dutyStatus, dutyStatusLabel, dutyStatusTone } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import type { Driver, Duty, Route } from "@/lib/types";

export interface VehicleAssignmentProps {
  vehicleId: string;
  duties: Duty[];
  drivers: Driver[];
  routes: Route[];
}

interface AssignmentItemProps {
  label: string;
  children: ReactNode;
}

function AssignmentItem({ label, children }: AssignmentItemProps) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">{label}</dt>
      <dd className="text-sm text-text-primary">{children}</dd>
    </div>
  );
}

export function VehicleAssignment({ vehicleId, duties, drivers, routes }: VehicleAssignmentProps) {
  const assignment = duties.find((duty) => duty.vehicleId === vehicleId && duty.isActive);

  if (!assignment) {
    return (
      <Card title="Asignación actual">
        <Hint>Este vehículo no tiene una asignación activa en este momento.</Hint>
      </Card>
    );
  }

  const route = routes.find((item) => item.id === assignment.routeId);
  const driver = drivers.find((item) => item.id === assignment.driverId);
  const status = dutyStatus(assignment);

  return (
    <Card title="Asignación actual">
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AssignmentItem label="Turno">{assignment.id}</AssignmentItem>
        <AssignmentItem label="Ruta">{route?.name ?? "Ruta no disponible"}</AssignmentItem>
        <AssignmentItem label="Conductor">{driver ? driverFullName(driver) : "Conductor no disponible"}</AssignmentItem>
        <AssignmentItem label="Ventana">
          <span className="tabular-nums">
            {formatDateTime(assignment.startAt)} — {formatDateTime(assignment.endAt)}
          </span>
        </AssignmentItem>
        <AssignmentItem label="Estado del turno">
          <StatusPill label={dutyStatusLabel(status)} tone={dutyStatusTone(status)} />
        </AssignmentItem>
      </dl>
    </Card>
  );
}
