"use client";

import { AppShell } from "@/components/layout/AppShell/AppShell";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Badge } from "@/components/ui/Badge/Badge";
import { useAllDuties, useDuty } from "@/hooks/duties/useDuties";
import { formatDateTime } from "@/lib/format";
import { DutyAssignmentCard } from "./DutyAssignmentCard";
import { DutyComplianceStrip } from "./DutyComplianceStrip";
import { DutyLinkButton } from "./DutyLinkButton";
import { DutyServiceTimeline } from "./DutyServiceTimeline";
import { DutyValidationCard } from "./DutyValidationCard";
import { dutyConflictInstructions, dutyConflictLabel, findDutyConflicts } from "./duty-conflicts";
import { dutyStateLabel, dutyStateTone } from "./duty-view";

export interface DutyDetailProps {
  id: string;
}

export function DutyDetail({ id }: DutyDetailProps) {
  const { data: duty, isPending, isError, refetch } = useDuty(id);
  const { data: allDuties = [] } = useAllDuties();

  if (isPending) {
    return (
      <AppShell>
        <FeedbackBanner tone="loading">Cargando turno…</FeedbackBanner>
      </AppShell>
    );
  }

  if (isError) {
    return (
      <AppShell>
        <div className="space-y-6">
          <PageHeader title="Error al cargar el turno" subtitle="No se pudo consultar la información del servicio." />
          <FeedbackBanner tone="error" onRetry={() => void refetch()}>
            No se pudo cargar el turno. Inténtalo de nuevo.
          </FeedbackBanner>
          <DutyLinkButton href="/duties" variant="secondary">Volver a turnos</DutyLinkButton>
        </div>
      </AppShell>
    );
  }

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

  const conflicts = findDutyConflicts(allDuties, duty);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title={"Turno " + duty.id}
          subtitle={"Ventana del " + formatDateTime(duty.startAt) + " al " + formatDateTime(duty.endAt)}
          action={
            <div className="flex flex-wrap items-center justify-end gap-3">
              <StatusPill label={dutyStateLabel(duty)} tone={dutyStateTone(duty)} />
              {conflicts.map((conflict) => {
                const label = dutyConflictLabel(conflict);
                const instruction = dutyConflictInstructions(conflict);
                return (
                  <Badge
                    key={`${conflict.resource}-${conflict.duty.id}`}
                    tone="incident"
                    title={instruction}
                    aria-label={`${label}. ${instruction}`}
                  >
                    {label}
                  </Badge>
                );
              })}
              <DutyLinkButton href={"/duties/" + duty.id + "/edit"}>Editar turno</DutyLinkButton>
              <DutyLinkButton href="/duties" variant="secondary">Volver a turnos</DutyLinkButton>
            </div>
          }
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3"><DutyServiceTimeline duty={duty} /></div>
          <div className="lg:col-span-2"><DutyAssignmentCard duty={duty} /></div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <DutyValidationCard duty={duty} />
          <DutyComplianceStrip duty={duty} />
        </div>
      </div>
    </AppShell>
  );
}
