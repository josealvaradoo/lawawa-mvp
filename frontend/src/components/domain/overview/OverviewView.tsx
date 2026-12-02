"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Button } from "@/components/ui/Button/Button";
import { Card } from "@/components/ui/Card/Card";
import { Table } from "@/components/ui/Table/Table";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { useAllVehicles } from "@/hooks/vehicles/useVehicles";
import { useAllRoutes } from "@/hooks/routes/useRoutes";
import { useAllDuties } from "@/hooks/duties/useDuties";
import { shortDutyId } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import styles from "@/components/domain/overview/OverviewView.module.css";

export function OverviewView() {
  const drivers = useAllDrivers();
  const vehicles = useAllVehicles();
  const routes = useAllRoutes();
  const duties = useAllDuties();

  const driverRows = drivers.data ?? [];
  const vehicleRows = vehicles.data ?? [];
  const routeRows = routes.data ?? [];
  const dutyRows = duties.data ?? [];
  const queries = [drivers, vehicles, routes, duties];
  const isError = queries.some((query) => query.isError);
  const isLoading = queries.some((query) => query.isPending || query.isLoading);
  const retryFailedQueries = () => {
    for (const query of queries) {
      if (query.isError) void query.refetch();
    }
  };

  const header = (
    <PageHeader
      title="Resumen"
      subtitle="Estado operativo de la flota y los turnos programados."
      action={<Link href="/duties/new"><Button>Nuevo turno</Button></Link>}
    />
  );

  if (isError) {
    return (
      <AppShell>
        {header}
        <FeedbackBanner
          tone="error"
          title="No se pudieron cargar el resumen"
          onRetry={retryFailedQueries}
        >
          No se pudieron cargar los datos del resumen. Inténtalo de nuevo.
        </FeedbackBanner>
      </AppShell>
    );
  }

  if (isLoading) {
    return (
      <AppShell>
        {header}
        <FeedbackBanner tone="loading">Cargando datos del resumen…</FeedbackBanner>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {header}

      <div className={styles.kpis}>
        <KpiCard label="Turnos" value={dutyRows.length} foot="registrados" />
        <KpiCard label="Vehículos" value={vehicleRows.length} foot="registrados" tone="active" />
        <KpiCard label="Rutas" value={routeRows.length} foot="registradas" tone="pending" />
        <KpiCard label="Conductores" value={driverRows.length} foot="registrados" tone="active" />
      </div>

      <div className={styles.grid}>
        <Card title="Turnos registrados">
          {dutyRows.length === 0 ? (
            <EmptyState
              title="Todavía no hay turnos programados"
              description="Registra un turno para comenzar a planificar la operación de la flota."
              action={<Link href="/duties/new"><Button>Crear primer turno</Button></Link>}
            />
          ) : (
            <Table
              caption="Turnos registrados"
              columns={[
                { key: "id", header: "ID", mono: true },
                { key: "start", header: "Inicio", mono: true },
                { key: "route", header: "Ruta" },
                { key: "driver", header: "Conductor" },
                { key: "status", header: "Estado" },
              ]}
              rows={dutyRows.slice(0, 5).map((duty) => {
                const route = routeRows.find((item) => item.id === duty.routeId);
                const driver = driverRows.find((item) => item.id === duty.driverId);
                return {
                  id: <span className="font-wawa-mono tabular-nums" title={duty.id}>{shortDutyId(duty.id)}</span>,
                  start: formatDateTime(duty.startAt),
                  route: route?.name ?? duty.routeId,
                  driver: driver ? driver.firstName + " " + driver.lastName : duty.driverId,
                  status: <StatusPill label={duty.isActive ? "Activo" : "Inactivo"} tone={duty.isActive ? "active" : "offline"} />,
                };
              })}
            />
          )}
        </Card>

        <Card title="Flota registrada">
          <div className={styles.fleet}>
            <div><p className={styles.metric}>{vehicleRows.filter((item) => item.isActive).length}</p><p className={styles.metricLabel}>Vehículos activos</p></div>
            <div><p className={styles.metric}>{driverRows.filter((item) => item.isActive).length}</p><p className={styles.metricLabel}>Conductores activos</p></div>
            <div><p className={styles.metric}>{routeRows.filter((item) => item.isActive).length}</p><p className={styles.metricLabel}>Rutas activas</p></div>
            <div className={styles.links}>
              <Link href="/drivers">Conductores</Link>
              <Link href="/vehicles">Vehículos</Link>
              <Link href="/routes">Rutas</Link>
              <Link href="/duties">Turnos</Link>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
