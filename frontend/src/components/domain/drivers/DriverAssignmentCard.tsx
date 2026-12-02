import { Card } from "@/components/ui/Card/Card";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { vehicleLabel } from "@/lib/domain";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { DriverAssignment } from "./driver-view-model";
import { DriverField } from "./DriverField";

export interface DriverAssignmentCardProps {
  assignment: DriverAssignment | null;
}

export function DriverAssignmentCard({ assignment }: DriverAssignmentCardProps) {
  if (!assignment) {
    return (
      <Card title="Vehículo asignado">
        <Paragraph>El conductor no tiene una asignación vigente en este momento.</Paragraph>
      </Card>
    );
  }

  const { vehicle, duty, route } = assignment;

  return (
    <Card title="Vehículo asignado">
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverField label="Vehículo" schemaKey="vehicleId">
          <span className="font-medium">{vehicleLabel(vehicle)}</span>
        </DriverField>
        <DriverField label="Placa" schemaKey="plate">
          <span className="font-wawa-mono tabular-nums">{vehicle.plate}</span>
        </DriverField>
        <DriverField label="Capacidad" schemaKey="maxPassengers">
          <span className="tabular-nums">{formatNumber(vehicle.maxPassengers)} pasajeros</span>
        </DriverField>
        <DriverField label="Turno vigente" schemaKey="dutyId">
          <span className="font-wawa-mono tabular-nums">{duty.id}</span>
        </DriverField>
        <DriverField label="Ruta" schemaKey="routeId">
          {route ? route.name : "Sin ruta asociada"}
        </DriverField>
        <DriverField label="Horario" schemaKey="startAt">
          <span className="tabular-nums">{formatDateTime(duty.startAt)}</span>
        </DriverField>
      </div>
    </Card>
  );
}
