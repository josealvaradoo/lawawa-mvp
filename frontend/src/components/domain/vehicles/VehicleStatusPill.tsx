import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { vehicleStatus } from "./vehicle-presentation";

export interface VehicleStatusPillProps {
  isActive: boolean;
}

export function VehicleStatusPill({ isActive }: VehicleStatusPillProps) {
  const status = vehicleStatus({ isActive });
  return <StatusPill label={status.label} tone={status.tone} />;
}
