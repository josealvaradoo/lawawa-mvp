"use client";

import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Card } from "@/components/ui/Card/Card";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { useAllDuties } from "@/hooks/duties/useDuties";
import { useRoute } from "@/hooks/routes/useRoutes";
import { useAllVehicles } from "@/hooks/vehicles/useVehicles";
import { RouteActionLink } from "./RouteActionLink";
import { RouteDutiesPanel } from "./RouteDutiesPanel";
import { RouteMap } from "./RouteMap";
import { RoutePointsPanel } from "./RoutePointsPanel";

export interface RouteDetailViewProps {
  routeId: string;
}

export function RouteDetailView({ routeId }: RouteDetailViewProps) {
  const routeQuery = useRoute(routeId);
  const dutiesQuery = useAllDuties();
  const driversQuery = useAllDrivers();
  const vehiclesQuery = useAllVehicles();

  if (routeQuery.isLoading || dutiesQuery.isLoading || driversQuery.isLoading || vehiclesQuery.isLoading) {
    return <p className="p-8 text-sm text-text-secondary" role="status">Cargando ruta…</p>;
  }

  if (routeQuery.isError || dutiesQuery.isError || driversQuery.isError || vehiclesQuery.isError) {
    return <p className="p-8 text-sm text-text-secondary" role="alert">No se pudo cargar la ruta.</p>;
  }

  const route = routeQuery.data;
  if (!route) {
    return (
      <Card>
        <EmptyState
          title="Ruta no encontrada"
          description="La ruta solicitada no existe o fue eliminada."
          action={<RouteActionLink href="/routes">Volver a rutas</RouteActionLink>}
        />
      </Card>
    );
  }

  const duties = dutiesQuery.data ?? [];
  const drivers = driversQuery.data ?? [];
  const vehicles = vehiclesQuery.data ?? [];
  const assignedDuties = duties.filter((duty) => duty.routeId === route.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={route.name}
        subtitle={`${route.id} · ${route.points.length} paradas en el recorrido`}
        action={
          <div className="flex items-center gap-4">
            <RouteActionLink href={`/routes/${route.id}/edit`} variant="secondary">
              Editar ruta
            </RouteActionLink>
            <Link href="/routes" className="text-sm font-semibold text-brand-primary hover:underline">
              Volver al listado
            </Link>
          </div>
        }
      />
      <StatusPill
        label={route.isActive ? "Ruta activa" : "Ruta inactiva"}
        tone={route.isActive ? "active" : "offline"}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <RoutePointsPanel points={route.points} />
        </div>
        <div className="lg:col-span-7">
          <RouteMap points={route.points} routeName={route.name} />
        </div>
      </div>

      <RouteDutiesPanel duties={assignedDuties} drivers={drivers} vehicles={vehicles} />
    </div>
  );
}
