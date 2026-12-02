"use client";

import { AppShell } from "@/components/layout/AppShell/AppShell";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { useAppState } from "@/hooks/useAppState";
import { formatDateTime } from "@/lib/format";
import { DutyAssignmentCard } from "./DutyAssignmentCard";
import { DutyComplianceStrip } from "./DutyComplianceStrip";
import { DutyLinkButton } from "./DutyLinkButton";
import { DutyServiceTimeline } from "./DutyServiceTimeline";
import { DutyValidationCard } from "./DutyValidationCard";
import { dutyChecks, dutyValidationMessages, describeDuty } from "./duty-view";

export interface DutyDetailProps {
  id: string;
}

export function DutyDetail({ id }: DutyDetailProps) {
  const { drivers, vehicles, routes, duties } = useAppState();
  const duty = duties.find((item) => item.id === id);

  if (!duty) {
    return (
      <AppShell>
        <div className="space-y-6">
          <PageHeader title="Turno no encontrado" subtitle="El identificador solicitado no está en el planificador." />
          <EmptyState
            title="No pudimos localizar este turno"
            description="Puede que haya sido eliminado o que el enlace no sea correcto."
            action={<DutyLinkButton href="/duties" variant="secondary">Volver a turnos</DutyLinkButton>}
          />
        </div>
      </AppShell>
    );
  }

  const view = describeDuty(duty, { drivers, vehicles, routes });
  const checks = dutyChecks(duty, duties, view);
  const messages = dutyValidationMessages(checks);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title={"Turno " + duty.id}
          subtitle={"Servicio del " + formatDateTime(duty.startAt) + " · " + view.routeName}
          action={
            <div className="flex flex-wrap items-center justify-end gap-3">
              <StatusPill label={view.statusLabel} tone={view.statusTone} />
              <DutyLinkButton href="/duties" variant="secondary">Volver a turnos</DutyLinkButton>
            </div>
          }
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3"><DutyServiceTimeline duty={duty} view={view} /></div>
          <div className="lg:col-span-2"><DutyAssignmentCard duty={duty} view={view} /></div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <DutyValidationCard duty={duty} view={view} checks={checks} messages={messages} />
          <DutyComplianceStrip checks={checks} />
        </div>
      </div>
    </AppShell>
  );
}
