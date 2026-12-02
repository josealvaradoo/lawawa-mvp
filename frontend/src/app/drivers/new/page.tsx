import { DriverFormView } from "@/components/domain/drivers/DriverFormView";
import { AppShell } from "@/components/layout/AppShell/AppShell";

export default function NewDriverPage() {
  return (
    <AppShell>
      <DriverFormView />
    </AppShell>
  );
}
