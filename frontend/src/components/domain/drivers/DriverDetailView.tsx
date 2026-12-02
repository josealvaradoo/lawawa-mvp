"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card/Card";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { useAppState } from "@/hooks/useAppState";
import { driverFullName } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import type { Driver } from "@/lib/types";
import { DriverAssignmentCard } from "./DriverAssignmentCard";
import { DriverField } from "./DriverField";
import { DriverLicenseCard } from "./DriverLicenseCard";
import { DriverProfileCard } from "./DriverProfileCard";
import { findDriverAssignment } from "./driver-view-model";

const backLinkClasses = "inline-flex h-9 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-3 text-xs font-semibold text-text-primary hover:bg-surface-canvas";

export interface DriverDetailViewProps {
  driverId: string;
}

function PersonalDataCard({ driver }: { driver: Driver }) {
  return (
    <Card title="Datos personales">
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverField label="Nombre" schemaKey="firstName">{driver.firstName}</DriverField>
        <DriverField label="Apellido" schemaKey="lastName">{driver.lastName}</DriverField>
        <DriverField label="Cédula" schemaKey="dni"><span className="font-wawa-mono tabular-nums">{driver.dni}</span></DriverField>
        <DriverField label="Fecha de nacimiento" schemaKey="birthdate"><span className="tabular-nums">{formatDate(driver.birthdate)}</span></DriverField>
        <DriverField label="Correo electrónico" schemaKey="email">{driver.email}</DriverField>
        <DriverField label="Teléfono" schemaKey="phoneNumber"><span className="tabular-nums">{driver.phoneNumber}</span></DriverField>
        <DriverField label="Avatar" schemaKey="avatar">{driver.avatar || "Sin imagen registrada"}</DriverField>
        <DriverField label="Estado" schemaKey="isActive">{driver.isActive ? "Activo" : "Inactivo"}</DriverField>
      </div>
    </Card>
  );
}

export function DriverDetailView({ driverId }: DriverDetailViewProps) {
  const { drivers, duties, vehicles, routes } = useAppState();
  const driver = drivers.find((item) => item.id === driverId);

  if (!driver) {
    return (
      <div className="space-y-6">
        <PageHeader title="Conductor no encontrado" subtitle="El registro solicitado no está disponible." />
        <EmptyState
          title="Sin registro"
          description="Verifica el identificador del conductor o vuelve al listado."
          action={<Link href="/drivers" className={backLinkClasses}>Volver a conductores</Link>}
        />
      </div>
    );
  }

  const assignment = findDriverAssignment(driver.id, duties, vehicles, routes);

  return (
    <div className="space-y-6">
      <PageHeader
        title={driverFullName(driver)}
        subtitle="Ficha del conductor, documentación y asignación operativa."
        action={<Link href="/drivers" className={backLinkClasses}>← Volver a conductores</Link>}
      />
      <DriverProfileCard driver={driver} />
      <PersonalDataCard driver={driver} />
      <DriverLicenseCard driver={driver} />
      <DriverAssignmentCard assignment={assignment} />
    </div>
  );
}
