import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";

export interface VehicleDocumentationProps {
  vehicle: VehicleView;
}

export function VehicleDocumentation({ vehicle }: VehicleDocumentationProps) {
  return (
    <Card title="Documentación">
      <dl className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-sm text-text-secondary">Expediente de flota</dt>
          <dd className="font-wawa-mono text-xs tabular-nums text-text-primary">{vehicle.id}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-sm text-text-secondary">Registro interno</dt>
          <dd className="text-sm font-semibold text-text-primary">{vehicle.isActive ? "Activo" : "Inactivo"}</dd>
        </div>
      </dl>
      <Hint className="mt-4">No hay fechas de seguro o permiso registradas en el modelo actual.</Hint>
    </Card>
  );
}
