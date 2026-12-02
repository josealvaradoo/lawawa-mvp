import { AppShell } from "@/components/layout/AppShell/AppShell";
import { VehiclesView } from "@/components/domain/vehicles/VehiclesView";

export default function VehiclesPage() {
  return (
    <AppShell>
      <VehiclesView />
    </AppShell>
  );
}
