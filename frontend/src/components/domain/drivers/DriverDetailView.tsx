"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card/Card";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { useDriver } from "@/hooks/drivers/useDrivers";
import { driverFullName } from "@/lib/domain";
import type { DriverView } from "@/lib/driver/driver.type";
import { formatDate } from "@/lib/format";
import { DriverField } from "./DriverField";
import { DriverLicenseCard } from "./DriverLicenseCard";
import { DriverProfileCard } from "./DriverProfileCard";
import { driverStatus } from "./driver-view-model";

const backLinkClasses = "inline-flex h-9 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-3 text-xs font-semibold text-text-primary hover:bg-surface-canvas";

const editLinkClasses = "inline-flex h-9 items-center justify-center rounded-control bg-brand-primary px-3 text-xs font-semibold text-text-on-brand hover:bg-brand-primary-hover";

export interface DriverDetailViewProps {
  driverId: string;
}

function PersonalDataCard({ driver }: { driver: DriverView }) {
  const status = driverStatus(driver);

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
        <DriverField label="Estado" schemaKey="isActive">{status.label}</DriverField>
      </div>
    </Card>
  );
}

export function DriverDetailView({ driverId }: DriverDetailViewProps) {
  const { data: driver, isPending, isError, refetch } = useDriver(driverId);

  if (isPending) {
    return (
      <div className="p-8">
        <FeedbackBanner tone="loading" title="Cargando detalle del conductor…" onRetry={() => void refetch()}>
          Estamos obteniendo la ficha del conductor.
        </FeedbackBanner>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Conductor no disponible" subtitle="Revisa la conexión o vuelve al listado." />
        <FeedbackBanner tone="error" title="No se pudo cargar el detalle del conductor." onRetry={() => void refetch()}>
          Revisa la conexión e inténtalo de nuevo.
        </FeedbackBanner>
        <EmptyState
          title="Sin registro"
          description="Verifica el identificador del conductor o vuelve al listado."
          action={<Link href="/drivers" className={backLinkClasses}>Volver a conductores</Link>}
        />
      </div>
    );
  }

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

  return (
    <div className="space-y-6">
      <PageHeader
        title={driverFullName(driver)}
        subtitle="Ficha del conductor y documentación registrada."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/drivers" className={backLinkClasses}>← Volver a conductores</Link>
            <Link href={`/drivers/${driverId}/edit`} className={editLinkClasses}>Editar conductor</Link>
          </div>
        }
      />
      <DriverProfileCard driver={driver} />
      <PersonalDataCard driver={driver} />
      <DriverLicenseCard driver={driver} />
    </div>
  );
}
