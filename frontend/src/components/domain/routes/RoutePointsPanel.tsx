import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { routePointLabel } from "@/lib/domain";
import type { RoutePointPayload } from "@/lib/types";

export interface RoutePointsPanelProps {
  points: RoutePointPayload[];
}

function pointRole(index: number, total: number): string {
  if (total === 1) return "Única parada";
  if (index === 0) return "Origen";
  if (index === total - 1) return "Destino";
  return "Parada intermedia";
}

export function RoutePointsPanel({ points }: RoutePointsPanelProps) {
  if (points.length === 0) {
    return (
      <Card title="Paradas ordenadas">
        <Hint>Esta ruta todavía no tiene paradas registradas.</Hint>
      </Card>
    );
  }

  return (
    <Card title="Paradas ordenadas">
      <ol className="space-y-3">
        {points.map((point, index) => (
          <li
            className="flex items-start gap-3 rounded-control border border-border-subtle bg-surface-canvas p-3"
            key={`${point.x}-${point.y}-${index}`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill bg-brand-tint font-wawa-mono text-xs font-bold tabular-nums text-brand-primary"
            >
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-text-primary">{pointRole(index, points.length)}</p>
              <p className="font-wawa-mono text-xs tabular-nums text-text-secondary">
                {routePointLabel(index, point)}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <Hint className="mt-4">El orden de la lista define la secuencia del recorrido.</Hint>
    </Card>
  );
}
