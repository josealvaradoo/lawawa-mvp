import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import { formatNumber } from "@/lib/format";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";

export interface VehicleCapacityBarProps {
  vehicle: VehicleView;
}

export function VehicleCapacityBar({ vehicle }: VehicleCapacityBarProps) {
  return (
    <Card title="Capacidad">
      <p className="font-wawa-mono text-2xl font-bold tabular-nums text-text-primary">
        {formatNumber(vehicle.maxPassengers)} pasajeros
      </p>
      <div
        role="progressbar"
        aria-label={`Capacidad máxima de ${vehicle.plate}`}
        aria-valuemin={0}
        aria-valuemax={vehicle.maxPassengers}
        aria-valuenow={vehicle.maxPassengers}
        className="mt-4 h-2 w-full overflow-hidden rounded-pill bg-surface-canvas"
      >
        <div className="h-full rounded-pill bg-brand-primary" style={{ width: "100%" }} />
      </div>
      <Hint className="mt-2">La barra representa la capacidad declarada; no hay ocupación en tiempo real.</Hint>
    </Card>
  );
}
