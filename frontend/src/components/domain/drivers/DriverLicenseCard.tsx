import { Card } from "@/components/ui/Card/Card";
import { Badge } from "@/components/ui/Badge/Badge";
import { formatDate } from "@/lib/format";
import type { Driver } from "@/lib/types";
import { DriverField } from "./DriverField";
import { driverCompliance } from "./driver-view-model";

export interface DriverLicenseCardProps {
  driver: Driver;
}

export function DriverLicenseCard({ driver }: DriverLicenseCardProps) {
  const compliance = driverCompliance(driver);

  return (
    <Card title="Licencia y cumplimiento">
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverField label="Número de licencia" schemaKey="licenseNumber" hint="Documento de identidad registrado como referencia de licencia.">
          <span className="font-wawa-mono tabular-nums">{driver.dni}</span>
        </DriverField>
        <DriverField label="Estado de la licencia" schemaKey="licenseStatus">
          <Badge tone={compliance.tone}>{compliance.label}</Badge>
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
