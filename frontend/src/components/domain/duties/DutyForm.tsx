"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { FormField } from "@/components/composed/FormField/FormField";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { useCreateDuty, useDuty, useUpdateDuty } from "@/hooks/duties/useDuties";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { useAllRoutes } from "@/hooks/routes/useRoutes";
import { useAllVehicles } from "@/hooks/vehicles/useVehicles";
import type { DutyPayload, DutyView } from "@/lib/duty/duty.type";
import { dutyOverlapMessage } from "./duty-overlap";

export interface DutyFormProps {
  id?: string;
  onCancel: () => void;
  onSaved?: (duty: DutyView) => void;
}

const controlClass =
  "mt-1 h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary disabled:opacity-60";

const emptyDuty: DutyPayload = { routeId: "", vehicleId: "", driverId: "", startAt: "", endAt: "" };
const INVALID_RANGE_MESSAGE = "La hora de fin debe ser posterior a la hora de inicio.";
const DETAIL_LOADING_MESSAGE = "Cargando turno para editar…";
const DETAIL_ERROR_MESSAGE = "No se pudo cargar el turno para editar.";

function toDateTimeLocal(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (part: number) => String(part).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-") + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

interface CatalogSelectProps<T> {
  label: string;
  name: keyof DutyPayload;
  items: T[] | undefined;
  isPending: boolean;
  isError: boolean;
  loadingMessage: string;
  errorMessage: string;
  value: string;
  optionValue: (item: T) => string;
  optionLabel: (item: T) => string;
  onValueChange: (value: string) => void;
  emptyMessage: string;
  emptyAction: { href: string; label: string };
}

function CatalogSelect<T>({
  label,
  name,
  items,
  isPending,
  isError,
  loadingMessage,
  errorMessage,
  value,
  optionValue,
  optionLabel,
  onValueChange,
  emptyMessage,
  emptyAction,
}: CatalogSelectProps<T>) {
  const isEmpty = !isPending && !isError && Array.isArray(items) && items.length === 0;
  return (
    <FormField label={label} schemaKey={name}>
      <select
        id={name}
        name={name}
        aria-label={label}
        required
        disabled={isPending || isError}
        className={controlClass}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      >
        <option value="">Selecciona una opción</option>
        {(items ?? []).map((item) => {
          const id = optionValue(item);
          return <option key={id} value={id}>{optionLabel(item)}</option>;
        })}
      </select>
      {isPending ? <p role="status" className="text-xs text-text-secondary">{loadingMessage}</p> : null}
      {!isPending && isError ? (
        <p role="alert" className="text-xs text-status-incident-text">{errorMessage}</p>
      ) : null}
      {isEmpty ? (
        <p role="status" className="text-xs text-text-secondary">
          {emptyMessage}{" "}
          <Link className="font-semibold text-brand-primary underline" href={emptyAction.href}>{emptyAction.label}</Link>
        </p>
      ) : null}
    </FormField>
  );
}

export function DutyForm({ id, onCancel, onSaved }: DutyFormProps) {
  const isEditing = Boolean(id);
  const routesQuery = useAllRoutes();
  const vehiclesQuery = useAllVehicles();
  const driversQuery = useAllDrivers();
  const dutyQuery = useDuty(id ?? "");
  const createDuty = useCreateDuty();
  const updateDuty = useUpdateDuty();
  const mutation = isEditing ? updateDuty : createDuty;
  const [form, setForm] = useState<DutyPayload>(emptyDuty);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const detailPending = isEditing && dutyQuery.isPending;
  const detailError = isEditing && dutyQuery.isError;

  useEffect(() => {
    if (!id || !dutyQuery.data) return;
    const duty = dutyQuery.data;
    const timer = window.setTimeout(() => {
      setForm({
        routeId: duty.routeId,
        vehicleId: duty.vehicleId,
        driverId: duty.driverId,
        startAt: toDateTimeLocal(duty.startAt),
        endAt: toDateTimeLocal(duty.endAt),
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id, dutyQuery.data]);

  const start = Date.parse(form.startAt);
  const end = Date.parse(form.endAt);
  const hasWindow = Boolean(form.startAt && form.endAt) && Number.isFinite(start) && Number.isFinite(end);
  const invalidRange = hasWindow && end <= start;
  const hasRequired = Boolean(form.routeId && form.vehicleId && form.driverId && form.startAt && form.endAt);
  const emptyCatalog = (data: unknown, isPending: boolean, isError: boolean) => !isPending && !isError && Array.isArray(data) && data.length === 0;
  const missingCatalogs = [
    emptyCatalog(routesQuery.data, routesQuery.isPending, routesQuery.isError) ? "rutas activas" : null,
    emptyCatalog(vehiclesQuery.data, vehiclesQuery.isPending, vehiclesQuery.isError) ? "vehículos activos" : null,
    emptyCatalog(driversQuery.data, driversQuery.isPending, driversQuery.isError) ? "conductores activos" : null,
  ].filter(Boolean) as string[];
  const catalogsReady = missingCatalogs.length === 0;
  const missingCatalogMessage = catalogsReady ? null : "Crea " + missingCatalogs.join(", ") + " antes de guardar el turno.";
  const canSave = hasRequired && hasWindow && !invalidRange && catalogsReady && !mutation.isPending && !detailPending && !detailError;
  const mutationStateError = mutation.isError ? dutyOverlapMessage(null) : null;
  const visibleError = mutationError ?? mutationStateError ?? missingCatalogMessage ?? (invalidRange ? INVALID_RANGE_MESSAGE : null);
  const saveLabel = mutation.isPending
    ? (isEditing ? "Actualizando…" : "Guardando…")
    : (isEditing ? "Guardar cambios" : "Guardar turno");

  function update<K extends keyof DutyPayload>(key: K, value: DutyPayload[K]) {
    setMutationError(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!canSave) return;

    setMutationError(null);
    try {
      const duty = id
        ? await updateDuty.mutateAsync({ id, payload: form })
        : await createDuty.mutateAsync(form);
      onSaved?.(duty);
    } catch (error) {
      setMutationError(dutyOverlapMessage(error));
    }
  }

  return (
    <Drawer
      open
      title={isEditing ? "Editar turno" : "Nuevo turno"}
      onClose={onCancel}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
          <Button type="button" onClick={() => void save()} disabled={!canSave}>
            {saveLabel}
          </Button>
        </div>
      }
    >
      <form className="space-y-5" onSubmit={(event) => void save(event)}>
        <Paragraph>
          {isEditing
            ? "Actualiza la ruta, el vehículo y el conductor asignados a este turno."
            : "Asigna una ruta, un vehículo y un conductor a una ventana horaria concreta."}
        </Paragraph>
        <Paragraph tone="muted">La disponibilidad y los solapamientos se validan en el servidor al guardar.</Paragraph>

        {detailPending ? (
          <p role="status" className="rounded-control bg-surface-canvas px-3 py-2 text-sm text-text-secondary">
            {DETAIL_LOADING_MESSAGE}
          </p>
        ) : null}
        {detailError ? (
          <p role="alert" className="rounded-control bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text">
            {DETAIL_ERROR_MESSAGE}
          </p>
        ) : null}
        {visibleError ? (
          <p role="alert" className="rounded-control bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text">
            {visibleError}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <CatalogSelect
            label="Ruta"
            name="routeId"
            items={routesQuery.data}
            isPending={routesQuery.isPending}
            isError={routesQuery.isError}
            loadingMessage="Cargando rutas…"
            errorMessage="No se pudieron cargar las rutas."
            value={form.routeId}
            optionValue={(route) => route.id}
            optionLabel={(route) => route.name}
            onValueChange={(value) => update("routeId", value)}
            emptyMessage="No hay rutas activas."
            emptyAction={{ href: "/routes/new", label: "Crear ruta" }}
          />
          <CatalogSelect
            label="Vehículo"
            name="vehicleId"
            items={vehiclesQuery.data}
            isPending={vehiclesQuery.isPending}
            isError={vehiclesQuery.isError}
            loadingMessage="Cargando vehículos…"
            errorMessage="No se pudieron cargar los vehículos."
            value={form.vehicleId}
            optionValue={(vehicle) => vehicle.id}
            optionLabel={(vehicle) => `${vehicle.name} (${vehicle.plate})`}
            onValueChange={(value) => update("vehicleId", value)}
            emptyMessage="No hay vehículos activos."
            emptyAction={{ href: "/vehicles/new", label: "Crear vehículo" }}
          />
          <CatalogSelect
            label="Conductor"
            name="driverId"
            items={driversQuery.data}
            isPending={driversQuery.isPending}
            isError={driversQuery.isError}
            loadingMessage="Cargando conductores…"
            errorMessage="No se pudieron cargar los conductores."
            value={form.driverId}
            optionValue={(driver) => driver.id}
            optionLabel={(driver) => `${driver.firstName} ${driver.lastName}`}
            onValueChange={(value) => update("driverId", value)}
            emptyMessage="No hay conductores activos."
            emptyAction={{ href: "/drivers/new", label: "Crear conductor" }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Inicio del turno" schemaKey="startAt">
            <input
              id="startAt"
              name="startAt"
              aria-label="Inicio del turno"
              type="datetime-local"
              required
              className={controlClass + " font-wawa-mono tabular-nums"}
              value={form.startAt}
              onChange={(event) => update("startAt", event.target.value)}
            />
          </FormField>

          <FormField label="Fin del turno" schemaKey="endAt">
            <input
              id="endAt"
              name="endAt"
              aria-label="Fin del turno"
              type="datetime-local"
              required
              className={controlClass + " font-wawa-mono tabular-nums"}
              value={form.endAt}
              onChange={(event) => update("endAt", event.target.value)}
            />
          </FormField>
        </div>
      </form>
    </Drawer>
  );
}
