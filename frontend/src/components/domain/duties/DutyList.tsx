"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { useAppState } from "@/hooks/useAppState";
import { DutyLinkButton } from "./DutyLinkButton";
import { DutyListToolbar, type DutyStatusFilter } from "./DutyListToolbar";
import { DutyTable } from "./DutyTable";
import { describeDuty, normalizeSearch, type DutyCatalog } from "./duty-view";

export function DutyList() {
  const { drivers, vehicles, routes, duties } = useAppState();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<DutyStatusFilter>("all");

  const catalog = useMemo<DutyCatalog>(() => ({ drivers, vehicles, routes }), [drivers, vehicles, routes]);
  const enriched = useMemo(
    () => duties.map((duty) => ({ duty, view: describeDuty(duty, catalog) })),
    [duties, catalog],
  );
  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return enriched.filter(({ duty, view }) => {
      const matchesStatus = status === "all" || view.status === status;
      const haystack = normalizeSearch(
        [duty.id, view.routeName, view.driverName, view.vehicleName, view.vehiclePlate].join(" "),
      );
      return matchesStatus && haystack.includes(needle);
    });
  }, [enriched, query, status]);

  const activeCount = duties.filter((duty) => duty.isActive).length;
  const inTransitCount = enriched.filter(({ view }) => view.status === "inTransit").length;
  const completedCount = enriched.filter(({ view }) => view.status === "completed").length;

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Turnos"
          subtitle="Planificación y seguimiento de la operación diaria."
          action={<DutyLinkButton href="/duties/new">Nuevo turno</DutyLinkButton>}
        />

        <section aria-label="Indicadores de turnos" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Turnos registrados" value={duties.length} foot="En el planificador" tone="brand" />
          <KpiCard label="Turnos activos" value={activeCount} foot="Disponibles para operar" tone="active" />
          <KpiCard label="En ruta" value={inTransitCount} foot="Ventana en curso" tone="pending" />
          <KpiCard label="Completados" value={completedCount} foot="Servicio finalizado" tone="active" />
        </section>

        <DutyListToolbar query={query} onQueryChange={setQuery} status={status} onStatusChange={setStatus} />

        {filtered.length > 0 ? (
          <DutyTable
            duties={filtered.map(({ duty }) => duty)}
            drivers={drivers}
            vehicles={vehicles}
            routes={routes}
          />
        ) : (
          <EmptyState
            title="No hay turnos que coincidan"
            description="Ajusta los filtros o crea un nuevo turno para comenzar la planificación."
            action={<DutyLinkButton href="/duties/new">Nuevo turno</DutyLinkButton>}
          />
        )}
      </div>
    </AppShell>
  );
}
