import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { routePointLabel } from "@/lib/domain";
import type { RoutePointPayload } from "@/lib/types";
import { toSvgPathPoints } from "./routeMapGeometry";
import styles from "./RouteMap.module.css";

export interface RouteMapProps {
  points: RoutePointPayload[];
  routeName: string;
}

const WIDTH = 700;
const HEIGHT = 360;
const VERTICAL_LINES = [100, 200, 300, 400, 500, 600];
const HORIZONTAL_LINES = [90, 180, 270];

export function RouteMap({ points, routeName }: RouteMapProps) {
  const svgPoints = toSvgPathPoints(points, WIDTH, HEIGHT);
  const polyline = svgPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const description =
    points.length === 0
      ? `Mapa de la ruta ${routeName} sin paradas trazadas`
      : `Mapa de la ruta ${routeName} con ${points.length} paradas`;

  return (
    <Card title="Mapa de la ruta">
      <div className={styles.frame}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={description}
          className={styles.svg}
        >
          <rect className={styles.canvas} height={HEIGHT} width={WIDTH} x="0" y="0" />
          {VERTICAL_LINES.map((x) => (
            <line className={styles.grid} key={`v-${x}`} x1={x} x2={x} y1="0" y2={HEIGHT} />
          ))}
          {HORIZONTAL_LINES.map((y) => (
            <line className={styles.grid} key={`h-${y}`} x1="0" x2={WIDTH} y1={y} y2={y} />
          ))}
          {svgPoints.length > 1 ? <polyline className={styles.path} points={polyline} /> : null}
          {svgPoints.map((point, index) => (
            <g key={`${point.x}-${point.y}-${index}`}>
              <circle className={styles.marker} cx={point.x} cy={point.y} r="12" />
              <text
                className={styles.markerText}
                dominantBaseline="central"
                textAnchor="middle"
                x={point.x}
                y={point.y}
              >
                {index + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>
      {points.length === 0 ? (
        <Hint className="mt-3">Esta ruta todavía no tiene paradas trazadas.</Hint>
      ) : (
        <Hint className="mt-3">
          {routePointLabel(0, points[0])} · {points.length === 1 ? "1 parada" : `${points.length} paradas`} en el recorrido.
        </Hint>
      )}
    </Card>
  );
}
