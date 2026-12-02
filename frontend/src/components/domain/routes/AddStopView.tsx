"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button/Button";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { formatCoordinate } from "@/lib/format";
import type { RoutePayload, RoutePointPayload } from "@/lib/types";
import { RouteActionLink } from "./RouteActionLink";
import { MapboxRouteMapLoader } from "./MapboxRouteMapLoader";
import { readRouteDraft, writeRouteDraft } from "./routeDraft";

const MAP_LABEL = "Área del mapa para colocar una parada";

export function AddStopView() {
  const router = useRouter();
  const toast = useToast();
  const [point, setPoint] = useState<RoutePointPayload | null>(null);
  const [draft] = useState<RoutePayload>(() => readRouteDraft());

  const handlePointSelect = useCallback((nextPoint: RoutePointPayload) => {
    setPoint(nextPoint);
  }, []);

  function handleAddPoint() {
    if (!point) return;
    const currentDraft = readRouteDraft();
    writeRouteDraft({ ...currentDraft, points: [...currentDraft.points, point] });
    toast.success("Parada añadida a la ruta.");
    router.push("/routes/new");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Añadir parada"
        subtitle="Coloca el marcador en el mapa para definir la siguiente parada de la ruta."
        action={<RouteActionLink href="/routes/new" variant="secondary">Volver al formulario</RouteActionLink>}
      />

      <Card title="Ubicación de la parada">
        <Hint id="add-stop-help">
          Haz clic en el mapa para colocar la parada. También puedes usar el botón «Colocar parada en el centro del mapa».
        </Hint>

        <div className="mt-4" id="add-stop-help-map">
          <MapboxRouteMapLoader
            label={MAP_LABEL}
            onPointSelect={handlePointSelect}
            points={draft.points}
            selectedPoint={point}
          />
        </div>

        {point ? (
          <p
            aria-label="Parada colocada"
            aria-live="polite"
            className="mt-3 text-xs text-text-secondary"
            role="status"
          >
            Parada colocada
          </p>
        ) : null}

        <div
          aria-label="Coordenadas seleccionadas"
          aria-atomic="true"
          aria-live="polite"
          className="mt-4 flex gap-6 rounded-control border border-border-subtle bg-surface-canvas p-4"
          role="status"
        >
          <span className="sr-only">
            {point
              ? `Parada seleccionada en x ${formatCoordinate(point.x)} e y ${formatCoordinate(point.y)}.`
              : "Todavía no hay una parada seleccionada en el mapa."}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-text-secondary">x</span>
            <span className="font-wawa-mono text-sm tabular-nums text-text-primary">
              {point ? formatCoordinate(point.x) : "—"}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-text-secondary">y</span>
            <span className="font-wawa-mono text-sm tabular-nums text-text-primary">
              {point ? formatCoordinate(point.y) : "—"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Hint>Se añadirá a la ruta «{draft.name || "sin nombre"}».</Hint>
            {point ? null : (
              <Hint id="add-point-help">Coloca un marcador en el mapa para poder añadir el punto.</Hint>
            )}
          </div>
          <Button
            aria-describedby={point ? undefined : "add-point-help"}
            disabled={!point}
            onClick={handleAddPoint}
          >
            Añadir punto
          </Button>
        </div>
      </Card>
    </div>
  );
}
