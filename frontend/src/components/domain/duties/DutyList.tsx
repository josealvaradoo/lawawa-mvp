"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell/AppShell";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { useAllDuties } from "@/hooks/duties/useDuties";
import { DutyLinkButton } from "./DutyLinkButton";
import { DutyListToolbar, type DutyStatusFilter } from "./DutyListToolbar";
import { DutyTable } from "./DutyTable";
import { normalizeSearch } from "./duty-view";

export function DutyList() {
  const { data: duties = [], isPending, isError, refetch } = useAllDuties();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<DutyStatusFilter>("all");

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return duties.filter((duty) => {
      const matchesStatus = status === "all" || (status === "active" ? duty.isActive : !duty.isActive);
      const haystack = normalizeSearch(
        [duty.routeName, duty.driverName, duty.vehicleName, duty.startAt, duty.endAt].join(" "),
      );
      return matchesStatus && haystack.includes(needle);
    });
  }, [duties, query, status]);

  const activeCount = duties.filter((duty) => duty.isActive).length;
  const ready = !isPending && !isError;

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Turnos"
          subtitle="Planificación y seguimiento de la operación diaria."
          action={<DutyLinkButton href="/duties/new">Nuevo turno</DutyLinkButton>}
        />

        {isPending ? <FeedbackBanner tone="loading">Cargando turnos…</FeedbackBanner> : null}
        {isError ? (
          <FeedbackBanner tone="error" onRetry={() => void refetch()}>
            No se pudieron cargar los turnos. Inténtalo de nuevo.
          </FeedbackBanner>
        ) : null}

        {ready ? (
          <>
            <section aria-label="Indicadores de turnos" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <KpiCard label="Turnos registrados" value={duties.length} foot="En el planificador" tone="brand" />
              <KpiCard label="Turnos activos" value={activeCount} foot="Disponibles para operar" tone="active" />
              <KpiCard label="Turnos inactivos" value={duties.length - activeCount} foot="Fuera de la operación" tone="pending" />
            </section>

            <DutyListToolbar query={query} onQueryChange={setQuery} status={status} onStatusChange={setStatus} />

            {filtered.length > 0 ? (
              <DutyTable duties={filtered} allDuties={duties} />
            ) : (
              <EmptyState
                title="No hay turnos que coincidan"
                description="Ajusta los filtros o crea un nuevo turno para comenzar la planificación."
                action={<DutyLinkButton href="/duties/new">Nuevo turno</DutyLinkButton>}
              />
            )}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
