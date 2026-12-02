import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card/Card";
import { vehicleLabel } from "@/lib/domain";
import type { Vehicle } from "@/lib/types";
import { VehicleStatusPill } from "./VehicleStatusPill";
import { vehicleType } from "./vehicle-presentation";

export interface VehicleTechnicalSheetProps {
  vehicle: Vehicle;
}

interface SheetItemProps {
  label: string;
  mono?: boolean;
  children: ReactNode;
}

function SheetItem({ label, mono = false, children }: SheetItemProps) {
  return (
    <div className="flex flex-col gap-1 border-b border-border-subtle pb-3">
      <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">{label}</dt>
      <dd className={mono ? "font-wawa-mono text-sm tabular-nums text-text-primary" : "text-sm text-text-primary"}>
        {children}
      </dd>
    </div>
  );
}

export function VehicleTechnicalSheet({ vehicle }: VehicleTechnicalSheetProps) {
  return (
    <Card title="Ficha técnica">
      <dl className="grid gap-4 sm:grid-cols-2">
        <SheetItem label="Identificador" mono>{vehicle.id}</SheetItem>
        <SheetItem label="Nombre operativo">{vehicle.name}</SheetItem>
        <SheetItem label="Marca y modelo">{vehicleLabel(vehicle)}</SheetItem>
        <SheetItem label="Tipo de vehículo">{vehicleType(vehicle)}</SheetItem>
        <SheetItem label="Color">{vehicle.color}</SheetItem>
        <SheetItem label="Estado"><VehicleStatusPill isActive={vehicle.isActive} /></SheetItem>
      </dl>
    </Card>
  );
}
