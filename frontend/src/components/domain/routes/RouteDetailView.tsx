"use client";

import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Card } from "@/components/ui/Card/Card";
import { useAppState } from "@/hooks/useAppState";
import { RouteActionLink } from "./RouteActionLink";
import { RouteDutiesPanel } from "./RouteDutiesPanel";
import { RouteMap } from "./RouteMap";
import { RoutePointsPanel } from "./RoutePointsPanel";

export interface RouteDetailViewProps {
  routeId: string;
}

export function RouteDetailView({ routeId }: RouteDetailViewProps) {
  const { routes, duties, drivers, vehicles } = useAppState();
  const route = routes.find((item) => item.id === routeId);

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

  const assignedDuties = duties.filter((duty) => duty.routeId === route.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={route.name}
        subtitle={`${route.id} · ${route.points.length} paradas en el recorrido`}
        action={
          <Link href="/routes" className="text-sm font-semibold text-brand-primary hover:underline">
            Volver al listado
          </Link>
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
