"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useAllDuties } from "@/hooks/duties/useDuties";
import { useAllRoutes } from "@/hooks/routes/useRoutes";
import { RouteActionLink } from "./RouteActionLink";
import { RouteTable } from "./RouteTable";
import { RouteToolbar } from "./RouteToolbar";

export function RouteListView() {
  const { data: routes = [], isLoading, isError } = useAllRoutes();
  const { data: duties = [] } = useAllDuties();
  const [query, setQuery] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);

  const filteredRoutes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return routes.filter((route) => {
      const matchesQuery =
        normalizedQuery === "" ||
        route.name.toLocaleLowerCase("es").includes(normalizedQuery) ||
        route.id.toLocaleLowerCase("es").includes(normalizedQuery);
      return matchesQuery && (!onlyActive || route.isActive);
    });
  }, [routes, query, onlyActive]);

  if (isLoading) {
    return <p className="p-8 text-sm text-text-secondary" role="status">Cargando rutas…</p>;
  }

  if (isError) {
    return <p className="p-8 text-sm text-text-secondary" role="alert">No se pudieron cargar las rutas.</p>;
  }

  const activeCount = routes.filter((route) => route.isActive).length;
  const stopCount = routes.reduce((total, route) => total + route.points.length, 0);
  const routeIds = new Set(routes.map((route) => route.id));
  const assignedDutyCount = duties.filter((duty) => routeIds.has(duty.routeId)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rutas"
        subtitle="Planifica recorridos, paradas y su disponibilidad operativa."
        action={<RouteActionLink href="/routes/new">+ Nueva ruta</RouteActionLink>}
      />

      <section aria-label="Indicadores de rutas" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Rutas activas" value={activeCount} foot={`de ${routes.length} rutas`} tone="active" />
        <KpiCard label="Paradas configuradas" value={stopCount} foot="en todas las rutas" tone="brand" />
        <KpiCard label="Turnos asignados" value={assignedDutyCount} foot="con ruta definida" tone="brand" />
        <KpiCard
          label="Rutas inactivas"
          value={routes.length - activeCount}
          foot="sin operación"
          tone="pending"
        />
      </section>

      <RouteToolbar
        query={query}
        onQueryChange={setQuery}
        onlyActive={onlyActive}
        onOnlyActiveChange={setOnlyActive}
      />

      {filteredRoutes.length > 0 ? (
        <RouteTable routes={filteredRoutes} />
      ) : (
        <EmptyState
          title="No hay rutas que mostrar"
          description="Ajusta los filtros o crea una nueva ruta para empezar a planificar recorridos."
          action={<RouteActionLink href="/routes/new">+ Nueva ruta</RouteActionLink>}
        />
      )}
    </div>
  );
}
