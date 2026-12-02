import { DriversListView } from "@/components/domain/drivers/DriversListView";
import { AppShell } from "@/components/layout/AppShell/AppShell";

export default function DriversPage() {
  return (
    <AppShell>
      <DriversListView />
    </AppShell>
  );
}
