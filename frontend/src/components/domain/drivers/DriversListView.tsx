"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/composed/EmptyState/EmptyState";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { KpiCard } from "@/components/composed/KpiCard/KpiCard";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { Avatar } from "@/components/ui/Avatar/Avatar";
import { Badge } from "@/components/ui/Badge/Badge";
import { Input } from "@/components/ui/Input/Input";
import { Label } from "@/components/ui/Label/Label";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { driverFullName, driverInitials } from "@/lib/domain";
import { driverStatus, matchesDriverSearch } from "./driver-view-model";

type StatusFilter = "all" | "active" | "inactive";

const columns: TableColumn[] = [
  { key: "driver", header: "Conductor" },
  { key: "identification", header: "Cédula / licencia" },
  { key: "phone", header: "Teléfono", mono: true },
  { key: "status", header: "Estado" },
  { key: "actions", header: "Acciones", align: "right" },
];

const primaryLinkClasses = "inline-flex h-10 items-center justify-center gap-2 rounded-control bg-brand-primary px-4 text-sm font-semibold text-text-on-brand hover:bg-brand-primary-hover";
const secondaryLinkClasses = "inline-flex h-9 items-center justify-center rounded-control border border-border-subtle bg-surface-card px-3 text-xs font-semibold text-text-primary hover:bg-surface-canvas";

export function DriversListView() {
  const { data: drivers = [], isPending, isError, refetch } = useAllDrivers();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const activeCount = drivers.filter((driver) => driver.isActive).length;
  const filteredDrivers = useMemo(() => drivers.filter((driver) => {
    const matchesText = matchesDriverSearch(driver, query);
    const matchesStatus = filter === "all" || (filter === "active" ? driver.isActive : !driver.isActive);
    return matchesText && matchesStatus;
  }), [drivers, query, filter]);

  const header = (
    <PageHeader
      title="Conductores"
      subtitle="Gestiona la documentación, el estado y la asignación de vehículos de la flota."
      action={
        <Link href="/drivers/new" className={primaryLinkClasses}>
          <span aria-hidden="true">+</span> Nuevo conductor
        </Link>
      }
    />
  );

  if (isPending) {
    return (
      <div className="space-y-6">
        {header}
        <FeedbackBanner tone="loading" title="Cargando conductores…" onRetry={() => void refetch()}>
          Estamos obteniendo el listado de la flota.
        </FeedbackBanner>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        {header}
        <FeedbackBanner tone="error" title="No se pudieron cargar los conductores." onRetry={() => void refetch()}>
          Revisa la conexión e inténtalo de nuevo.
        </FeedbackBanner>
      </div>
    );
  }

  const rows = filteredDrivers.map((driver) => {
    const status = driverStatus(driver);

    return {
      driver: (
        <div className="flex items-center gap-3">
          <Avatar initials={driverInitials(driver)} name={driverFullName(driver)} size="sm" />
          <div>
            <p className="font-semibold text-text-primary">{driverFullName(driver)}</p>
            <p className="font-wawa-mono text-xs tabular-nums text-text-muted">{driver.id}</p>
          </div>
        </div>
      ),
      identification: <span className="font-wawa-mono tabular-nums text-text-secondary">{driver.dni}</span>,
      phone: <span className="tabular-nums">{driver.phoneNumber}</span>,
      status: <Badge tone={status.tone}>{status.label}</Badge>,
      actions: (
        <Link href={"/drivers/" + driver.id} className={secondaryLinkClasses} aria-label={"Ver detalle de " + driverFullName(driver)}>
          Ver detalle
        </Link>
      ),
    };
  });

  return (
    <div className="space-y-6">
      {header}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard label="Total de conductores" value={drivers.length} foot="Registro completo" />
        <KpiCard label="Conductores activos" value={activeCount} tone="active" foot="Disponibles para turnos" />
        <KpiCard label="Conductores inactivos" value={drivers.length - activeCount} tone="incident" foot="Requieren revisión" />
      </div>

      <div className="flex flex-col gap-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card md:flex-row md:items-end md:justify-between">
        <Input
          type="search"
          label="Buscar conductor"
          placeholder="Buscar por nombre, cédula, correo o teléfono…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          wrapperClassName="w-full md:max-w-sm"
        />
        <div className="flex w-full flex-col gap-2 md:w-56">
          <Label htmlFor="driver-status-filter">Estado</Label>
          <select
            id="driver-status-filter"
            aria-label="Filtrar por estado"
            value={filter}
            onChange={(event) => setFilter(event.target.value as StatusFilter)}
            className="h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
      </div>

      {rows.length > 0 ? (
        <Table caption="Conductores registrados" columns={columns} rows={rows} />
      ) : (
        <EmptyState
          title="Sin resultados"
          description={drivers.length === 0
            ? "Todavía no hay conductores registrados en la flota."
            : "No hay conductores que coincidan con la búsqueda."}
          action={
            <Link href="/drivers/new" className={primaryLinkClasses}>Registrar conductor</Link>
          }
        />
      )}
    </div>
  );
}
