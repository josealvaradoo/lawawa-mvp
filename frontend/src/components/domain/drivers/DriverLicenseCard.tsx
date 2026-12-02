import { Card } from "@/components/ui/Card/Card";
import { Badge } from "@/components/ui/Badge/Badge";
import { formatDate } from "@/lib/format";
import type { DriverView } from "@/lib/driver/driver.type";
import { DriverField } from "./DriverField";
import { driverStatus } from "./driver-view-model";

export interface DriverLicenseCardProps {
  driver: DriverView;
}

export function DriverLicenseCard({ driver }: DriverLicenseCardProps) {
  const status = driverStatus(driver);

  return (
    <Card title="Licencia y cumplimiento">
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverField label="Número de licencia" schemaKey="licenseNumber" hint="Documento de identidad registrado como referencia de licencia.">
          <span className="font-wawa-mono tabular-nums">{driver.dni}</span>
        </DriverField>
        <DriverField label="Estado del conductor" schemaKey="licenseStatus">
          <Badge tone={status.tone}>{status.label}</Badge>
        </DriverField>
        <DriverField label="Fecha de nacimiento" schemaKey="birthdate">
          <span className="tabular-nums">{formatDate(driver.birthdate)}</span>
        </DriverField>
        <DriverField label="Registro interno" schemaKey="id">
          <span className="font-wawa-mono tabular-nums">{driver.id}</span>
        </DriverField>
      </div>
    </Card>
  );
}
