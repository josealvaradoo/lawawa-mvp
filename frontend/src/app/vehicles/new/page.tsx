import { AppShell } from "@/components/layout/AppShell/AppShell";
import { VehicleFormView } from "@/components/domain/vehicles/VehicleFormView";

export default function NewVehiclePage() {
  return (
    <AppShell>
      <VehicleFormView />
    </AppShell>
  );
}
