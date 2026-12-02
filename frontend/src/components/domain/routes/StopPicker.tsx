"use client";

import { useId } from "react";
import { Button } from "@/components/ui/Button/Button";
import { Hint } from "@/components/ui/Hint/Hint";
import { formatCoordinate } from "@/lib/format";
import type { RoutePointPayload } from "@/lib/types";
import { MapboxRouteMapLoader } from "./MapboxRouteMapLoader";

const MAP_LABEL = "Área del mapa para colocar una parada";

export interface StopPickerProps {
  points: RoutePointPayload[];
  selectedPoint: RoutePointPayload | null;
  onPointSelect: (point: RoutePointPayload) => void;
  onAdd: () => void;
  onCancel?: () => void;
  routeName?: string;
}

export function StopPicker({ points, selectedPoint, onPointSelect, onAdd, onCancel, routeName }: StopPickerProps) {
  const baseId = useId();
  const addHelpId = `${baseId}-add-help`;

  return (
    <div className="space-y-3">
      <Hint>Haz clic en el mapa para colocar la parada. También puedes usar el botón «Colocar parada en el centro del mapa».</Hint>

      <MapboxRouteMapLoader
        label={MAP_LABEL}
        onPointSelect={onPointSelect}
        points={points}
        selectedPoint={selectedPoint}
      />

      {selectedPoint ? (
        <p
          aria-label="Parada colocada"
          aria-live="polite"
          className="text-xs text-text-secondary"
          role="status"
        >
          Parada colocada
        </p>
      ) : null}

      <div
        aria-atomic="true"
        aria-label="Coordenadas seleccionadas"
        aria-live="polite"
        className="flex gap-6 rounded-control border border-border-subtle bg-surface-canvas p-4"
        role="status"
      >
        <span className="sr-only">
          {selectedPoint
            ? `Parada seleccionada en x ${formatCoordinate(selectedPoint.x)} e y ${formatCoordinate(selectedPoint.y)}.`
            : "Todavía no hay una parada seleccionada en el mapa."}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold text-text-secondary">x</span>
          <span className="font-wawa-mono text-sm tabular-nums text-text-primary">
            {selectedPoint ? formatCoordinate(selectedPoint.x) : "—"}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold text-text-secondary">y</span>
          <span className="font-wawa-mono text-sm tabular-nums text-text-primary">
            {selectedPoint ? formatCoordinate(selectedPoint.y) : "—"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          {routeName ? <Hint>Se añadirá a la ruta «{routeName}».</Hint> : null}
          {selectedPoint ? null : (
            <Hint id={addHelpId}>Coloca un marcador en el mapa para poder añadir el punto.</Hint>
          )}
        </div>
        <div className="flex gap-2">
          {onCancel ? <Button variant="secondary" onClick={onCancel}>Cancelar</Button> : null}
          <Button
            aria-describedby={selectedPoint ? undefined : addHelpId}
            disabled={!selectedPoint}
            onClick={onAdd}
          >
            Añadir punto
          </Button>
        </div>
      </div>
    </div>
  );
}
