import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { useAllDuties } from "@/hooks/duties/useDuties";
import { useAllRoutes } from "@/hooks/routes/useRoutes";
import { shortDutyId } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import type { DriverView } from "@/lib/driver/driver.type";

export interface VehicleAssignmentProps {
  vehicleId: string;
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

function driverDisplayName(driver: DriverView): string {
  return `${driver.firstName} ${driver.lastName}`;
}

export function VehicleAssignment({ vehicleId }: VehicleAssignmentProps) {
  const dutiesQuery = useAllDuties();
  const driversQuery = useAllDrivers();
  const routesQuery = useAllRoutes();
  const retry = () => {
    [dutiesQuery, driversQuery, routesQuery]
      .filter((query) => query.isError)
      .forEach((query) => { void query.refetch(); });
  };

  if (dutiesQuery.isPending || driversQuery.isPending || routesQuery.isPending) {
    return (
      <Card title="Turnos vinculados">
        <FeedbackBanner tone="loading">Cargando turnos vinculados…</FeedbackBanner>
      </Card>
    );
  }

  if (dutiesQuery.isError || driversQuery.isError || routesQuery.isError) {
    return (
      <Card title="Turnos vinculados">
        <FeedbackBanner tone="error" onRetry={retry}>
          No se pudieron cargar los turnos vinculados. Inténtalo de nuevo.
        </FeedbackBanner>
      </Card>
    );
  }

  const duties = dutiesQuery.data ?? [];
  const drivers = driversQuery.data ?? [];
  const routes = routesQuery.data ?? [];
  const linkedDuties = duties.filter((duty) => duty.vehicleId === vehicleId);

  if (linkedDuties.length === 0) {
    return (
      <Card title="Turnos vinculados">
        <Hint>Este vehículo no tiene turnos vinculados en el registro de turnos.</Hint>
      </Card>
    );
  }

  return (
    <Card title="Turnos vinculados">
      <div className="flex flex-col gap-4">
        {linkedDuties.map((duty) => {
          const route = routes.find((item) => item.id === duty.routeId);
          const driver = drivers.find((item) => item.id === duty.driverId);

          return (
            <div key={duty.id} className="rounded-card border border-border-subtle p-4">
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <AssignmentItem label="Turno">
                  <span className="font-wawa-mono tabular-nums" title={duty.id}>{shortDutyId(duty.id)}</span>
                </AssignmentItem>
                <AssignmentItem label="Ruta">{route?.name ?? "Ruta no disponible"}</AssignmentItem>
                <AssignmentItem label="Conductor">{driver ? driverDisplayName(driver) : "Conductor no disponible"}</AssignmentItem>
                <AssignmentItem label="Ventana">
                  <span className="tabular-nums">
                    {formatDateTime(duty.startAt)} — {formatDateTime(duty.endAt)}
                  </span>
                </AssignmentItem>
                <AssignmentItem label="Estado del turno">
                  <StatusPill
                    label={duty.isActive ? "Activo" : "Inactivo"}
                    tone={duty.isActive ? "active" : "offline"}
                  />
                </AssignmentItem>
              </dl>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
