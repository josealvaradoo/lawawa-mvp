"use client";

import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { useRouteDirections } from "@/hooks/routes/useRouteDirections";
import { routePointLabel } from "@/lib/domain";
import { formatRouteDistance, formatRouteDuration } from "@/lib/format";
import type { RoutePointPayload } from "@/lib/types";
import { MapboxRouteMapLoader } from "./MapboxRouteMapLoader";

export interface RouteMapProps {
  points: RoutePointPayload[];
  routeName: string;
}

export function RouteMap({ points, routeName }: RouteMapProps) {
  const directions = useRouteDirections(points);
  const description =
    points.length === 0
      ? `Mapa de la ruta ${routeName} sin paradas trazadas`
      : `Mapa de la ruta ${routeName} con ${points.length} ${points.length === 1 ? "parada" : "paradas"}`;

  return (
    <Card title="Mapa de la ruta">
      <MapboxRouteMapLoader
        label={description}
        points={points}
        routeGeometry={directions.data?.coordinates ?? null}
      />
      {points.length === 0 ? (
        <Hint className="mt-3">Esta ruta todavía no tiene paradas trazadas.</Hint>
      ) : (
        <Hint className="mt-3">
          {routePointLabel(0, points[0])} · {points.length === 1 ? "1 parada" : `${points.length} paradas`} en el recorrido.
        </Hint>
      )}
      <div className="mt-2" role="status">
        {directions.data ? (
          <Hint>
            Ruta por calles · {formatRouteDistance(directions.data.distanceMeters)} · {formatRouteDuration(directions.data.durationSeconds)}
          </Hint>
        ) : directions.isFetching ? (
          <Hint>Calculando ruta por calles…</Hint>
        ) : directions.isError ? (
          <Hint>No se pudo calcular la ruta por calles. Se muestra la línea directa.</Hint>
        ) : null}
      </div>
    </Card>
  );
}
