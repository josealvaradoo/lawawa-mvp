"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { Button } from "@/components/ui/Button/Button";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { formatCoordinate } from "@/lib/format";
import type { RoutePayload, RoutePointPayload } from "@/lib/types";
import { RouteActionLink } from "./RouteActionLink";
import { readRouteDraft, writeRouteDraft } from "./routeDraft";
import { pointFromViewport, viewportPosition } from "./routeMapGeometry";
import styles from "./RouteMap.module.css";

const WIDTH = 700;
const HEIGHT = 360;
const VERTICAL_LINES = [100, 200, 300, 400, 500, 600];
const HORIZONTAL_LINES = [90, 180, 270];

export function AddStopView() {
  const router = useRouter();
  const [point, setPoint] = useState<RoutePointPayload | null>(null);
  const [draft] = useState<RoutePayload>(() => readRouteDraft());

  function placeFromRatio(ratioX: number, ratioY: number) {
    setPoint(pointFromViewport(ratioX, ratioY));
  }

  function handleMapClick(event: MouseEvent<HTMLDivElement>) {
    const rectangle = event.currentTarget.getBoundingClientRect();
    if (rectangle.width === 0 || rectangle.height === 0) {
      placeFromRatio(0.5, 0.5);
      return;
    }
    placeFromRatio(
      (event.clientX - rectangle.left) / rectangle.width,
      (event.clientY - rectangle.top) / rectangle.height,
    );
  }

  function handleMapKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    placeFromRatio(0.5, 0.5);
  }

  function handleAddPoint() {
    if (!point) return;
    const currentDraft = readRouteDraft();
    writeRouteDraft({ ...currentDraft, points: [...currentDraft.points, point] });
    router.push("/routes/new");
  }

  const markerPosition = point ? viewportPosition(point, WIDTH, HEIGHT) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Añadir parada"
        subtitle="Coloca el marcador en el mapa para definir la siguiente parada de la ruta."
        action={<RouteActionLink href="/routes/new" variant="secondary">Volver al formulario</RouteActionLink>}
      />

      <Card title="Ubicación de la parada">
        <Hint id="add-stop-help">
          Haz clic en el mapa para colocar la parada. También puedes usar Enter o Espacio para centrarla.
        </Hint>

        <div
          aria-describedby="add-stop-help"
          aria-label="Área del mapa para colocar una parada"
          className={`${styles.frame} mt-4 cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus`}
          onClick={handleMapClick}
          onKeyDown={handleMapKeyDown}
          role="button"
          tabIndex={0}
        >
          <svg
            aria-label={point ? "Parada colocada" : "Mapa sin parada colocada"}
            className={styles.svg}
            role="img"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          >
            <rect className={styles.canvas} height={HEIGHT} width={WIDTH} x="0" y="0" />
            {VERTICAL_LINES.map((x) => (
              <line className={styles.grid} key={`v-${x}`} x1={x} x2={x} y1="0" y2={HEIGHT} />
            ))}
            {HORIZONTAL_LINES.map((y) => (
              <line className={styles.grid} key={`h-${y}`} x1="0" x2={WIDTH} y1={y} y2={y} />
            ))}
            {markerPosition ? (
              <g>
                <circle className={styles.placedMarker} cx={markerPosition.x} cy={markerPosition.y} r="14" />
                <text
                  className={styles.placedText}
                  dominantBaseline="central"
                  textAnchor="middle"
                  x={markerPosition.x}
                  y={markerPosition.y}
                >
                  P
                </text>
              </g>
            ) : null}
          </svg>
        </div>

        <div
          aria-label="Coordenadas seleccionadas"
          aria-live="polite"
          className="mt-4 flex gap-6 rounded-control border border-border-subtle bg-surface-canvas p-4"
          role="status"
        >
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
          <Hint>Se añadirá a la ruta «{draft.name || "sin nombre"}».</Hint>
          <Button disabled={!point} onClick={handleAddPoint}>Añadir punto</Button>
        </div>
      </Card>

    </div>
  );
}
