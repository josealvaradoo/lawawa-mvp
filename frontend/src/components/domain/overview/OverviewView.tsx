"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Button } from "@/components/ui/Button/Button";
import { Card } from "@/components/ui/Card/Card";
import { Table } from "@/components/ui/Table/Table";
import { useAppState } from "@/hooks/useAppState";
import { driverFullName } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { dutyStatus, dutyStatusLabel, dutyStatusTone } from "@/lib/domain";
import styles from "./OverviewView.module.css";

export function OverviewView() {
  const { drivers, vehicles, routes, duties } = useAppState();
  const activeDuties = duties.filter((duty) => duty.isActive);
  const inTransit = duties.filter((duty) => dutyStatus(duty) === "inTransit");
  const completed = duties.filter((duty) => dutyStatus(duty) === "completed");

  return (
    <AppShell>
      <PageHeader
        title="Resumen"
        subtitle="Estado operativo de la flota y los turnos programados."
        action={<Link href="/duties/new"><Button>Nuevo turno</Button></Link>}
      />

      <div className={styles.kpis}>
        <KpiCard label="Turnos activos" value={activeDuties.length} foot="en agenda" />
        <KpiCard label="En ruta" value={inTransit.length} foot="ahora" tone="active" />
        <KpiCard label="Completados" value={completed.length} foot="histórico" tone="pending" />
        <KpiCard label="Conflictos" value="00" foot="sin solapamientos" tone="active" />
      </div>

      <div className={styles.grid}>
        <Card title="Próximos turnos">
          <Table
            caption="Próximos turnos"
            columns={[
              { key: "id", header: "ID", mono: true },
              { key: "start", header: "Inicio", mono: true },
              { key: "route", header: "Ruta" },
              { key: "driver", header: "Conductor" },
              { key: "status", header: "Estado" },
            ]}
            rows={duties.slice(0, 5).map((duty) => {
              const route = routes.find((item) => item.id === duty.routeId);
              const driver = drivers.find((item) => item.id === duty.driverId);
              const status = dutyStatus(duty);
              return {
                id: duty.id,
                start: formatDateTime(duty.startAt),
                route: route?.name ?? "Ruta no disponible",
                driver: driver ? driverFullName(driver) : "Conductor no disponible",
                status: <StatusPill label={dutyStatusLabel(status)} tone={dutyStatusTone(status)} />,
              };
            })}
          />
        </Card>

        <Card title="Flota disponible">
          <div className={styles.fleet}>
            <div>
              <p className={styles.metric}>{vehicles.filter((vehicle) => vehicle.isActive).length}</p>
              <p className={styles.metricLabel}>Vehículos activos</p>
            </div>
            <div>
              <p className={styles.metric}>{drivers.filter((driver) => driver.isActive).length}</p>
              <p className={styles.metricLabel}>Conductores activos</p>
            </div>
            <div>
              <p className={styles.metric}>{routes.filter((route) => route.isActive).length}</p>
              <p className={styles.metricLabel}>Rutas activas</p>
            </div>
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
