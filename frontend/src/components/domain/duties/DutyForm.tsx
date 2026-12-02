"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { FormErrorSummary, type FormErrorItem } from "@/components/composed/FormErrorSummary/FormErrorSummary";
import { FormField } from "@/components/composed/FormField/FormField";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { useToast } from "@/components/providers/ToastProvider";
import { useAllDuties, useCreateDuty, useDuty, useUpdateDuty } from "@/hooks/duties/useDuties";
import { useAllDrivers } from "@/hooks/drivers/useDrivers";
import { useAllRoutes } from "@/hooks/routes/useRoutes";
import { useAllVehicles } from "@/hooks/vehicles/useVehicles";
import type { DutyPayload, DutyView } from "@/lib/duty/duty.type";
import { dutyConflictInstructions, dutyConflictLabel, findDutyConflicts } from "./duty-conflicts";
import { dutyConflictField, dutyOverlapMessage, type DutyConflictField } from "./duty-overlap";

export interface DutyFormProps {
  id?: string;
  onCancel: () => void;
  onSaved?: (duty: DutyView) => void;
}

type FieldName = keyof DutyPayload;
type FieldErrors = Partial<Record<FieldName, string>>;

const controlClass =
  "mt-1 h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary disabled:opacity-60";

const emptyDuty: DutyPayload = { routeId: "", vehicleId: "", driverId: "", startAt: "", endAt: "" };
const INVALID_RANGE_MESSAGE = "La hora de fin debe ser posterior a la hora de inicio.";
const DETAIL_LOADING_MESSAGE = "Cargando turno para editar…";
const DETAIL_ERROR_MESSAGE = "No se pudo cargar el turno para editar.";
const SAVE_SUCCESS_MESSAGE = "Turno guardado correctamente.";

const fieldLabels: Record<FieldName, string> = {
  routeId: "Ruta",
  vehicleId: "Vehículo",
  driverId: "Conductor",
  startAt: "Inicio del turno",
  endAt: "Fin del turno",
};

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
  error?: string;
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
  error,
  optionValue,
  optionLabel,
  onValueChange,
  emptyMessage,
  emptyAction,
}: CatalogSelectProps<T>) {
  const isEmpty = !isPending && !isError && Array.isArray(items) && items.length === 0;
  return (
    <div className="space-y-0.5">
      <FormField label={label} schemaKey={name} error={error} controlId={name}>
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
      </FormField>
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
    </div>
  );
}

export function DutyForm({ id, onCancel, onSaved }: DutyFormProps) {
  const isEditing = Boolean(id);
  const toast = useToast();
  const routesQuery = useAllRoutes();
  const vehiclesQuery = useAllVehicles();
  const driversQuery = useAllDrivers();
  const dutiesQuery = useAllDuties();
  const dutyQuery = useDuty(id ?? "");
  const createDuty = useCreateDuty();
  const updateDuty = useUpdateDuty();
  const mutation = isEditing ? updateDuty : createDuty;
  const [form, setForm] = useState<DutyPayload>(emptyDuty);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<FieldErrors>({});
  const [serverConflictField, setServerConflictField] = useState<DutyConflictField | null>(null);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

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
  const conflicts = findDutyConflicts(dutiesQuery.data, { ...form, id, isActive: true });

  const clientFieldErrors: FieldErrors = {
    routeId: form.routeId ? undefined : "Selecciona una ruta.",
    vehicleId: form.vehicleId ? undefined : "Selecciona un vehículo.",
    driverId: form.driverId ? undefined : "Selecciona un conductor.",
    startAt: !form.startAt
      ? "Selecciona la hora de inicio."
      : Number.isFinite(start) ? undefined : "Introduce una hora de inicio válida.",
    endAt: !form.endAt
      ? "Selecciona la hora de fin."
      : Number.isFinite(end) ? undefined : "Introduce una hora de fin válida.",
  };
  if (invalidRange) clientFieldErrors.endAt = INVALID_RANGE_MESSAGE;

  const visibleFieldErrors: FieldErrors = {};
  for (const name of Object.keys(clientFieldErrors) as FieldName[]) {
    const message = clientFieldErrors[name];
    if (message && (submitted || touched[name])) visibleFieldErrors[name] = message;
  }
  Object.assign(visibleFieldErrors, serverFieldErrors);

  const formErrorItems: FormErrorItem[] = (Object.keys(visibleFieldErrors) as FieldName[]).map((name) => ({
    id: name,
    label: fieldLabels[name],
    message: visibleFieldErrors[name] as string,
  }));

  const emptyCatalog = (data: unknown, isPending: boolean, isError: boolean) => !isPending && !isError && Array.isArray(data) && data.length === 0;
  const missingCatalogs = [
    emptyCatalog(routesQuery.data, routesQuery.isPending, routesQuery.isError) ? "rutas activas" : null,
    emptyCatalog(vehiclesQuery.data, vehiclesQuery.isPending, vehiclesQuery.isError) ? "vehículos activos" : null,
    emptyCatalog(driversQuery.data, driversQuery.isPending, driversQuery.isError) ? "conductores activos" : null,
  ].filter(Boolean) as string[];
  const catalogsReady = missingCatalogs.length === 0;
  const missingCatalogMessage = catalogsReady ? null : "Crea " + missingCatalogs.join(", ") + " antes de guardar el turno.";
  const canSave = hasRequired && hasWindow && !invalidRange && catalogsReady && conflicts.length === 0
    && !mutation.isPending && !detailPending && !detailError;
  const mutationStateError = mutation.isError ? dutyOverlapMessage(null) : null;
  const visibleError = mutationError ?? mutationStateError ?? missingCatalogMessage ?? (invalidRange ? INVALID_RANGE_MESSAGE : null);
  const errorTitle = serverConflictField
    ? "Conflicto confirmado por el servidor"
    : (mutationError || mutationStateError) ? "No se pudo guardar el turno" : "Revisa el turno antes de guardar";
  const saveLabel = mutation.isPending
    ? (isEditing ? "Actualizando…" : "Guardando…")
    : (isEditing ? "Guardar cambios" : "Guardar turno");

  function markTouched(name: FieldName) {
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function update<K extends keyof DutyPayload>(key: K, value: DutyPayload[K]) {
    markTouched(key);
    setMutationError(null);
    setServerConflictField(null);
    setServerFieldErrors((current) => {
      if (!current[key]) return current;
      const next: FieldErrors = { ...current };
      delete next[key];
      return next;
    });
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setSubmitted(true);
    if (!canSave) return;

    setMutationError(null);
    setServerFieldErrors({});
    setServerConflictField(null);
    try {
      const duty = id
        ? await updateDuty.mutateAsync({ id, payload: form })
        : await createDuty.mutateAsync(form);
      toast.success(SAVE_SUCCESS_MESSAGE);
      onSaved?.(duty);
    } catch (error) {
      const message = dutyOverlapMessage(error);
      const field = dutyConflictField(error);
      if (field) {
        setServerFieldErrors({ [field]: message });
        setServerConflictField(field);
      }
      setMutationError(message);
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
          <Button type="button" busy={mutation.isPending} disabled={!canSave} onClick={() => void save()}>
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
        <FormErrorSummary errors={formErrorItems} />
        {visibleError ? (
          <FeedbackBanner tone="error" title={errorTitle}>
            <p>{visibleError}</p>
            {serverConflictField ? (
              <p className="mt-1">
                Corrige el {serverConflictField === "vehicleId" ? "vehículo" : "conductor"} asignado o ajusta el horario
                y vuelve a intentarlo.
              </p>
            ) : null}
          </FeedbackBanner>
        ) : null}
        {conflicts.length > 0 && !serverConflictField ? (
          <FeedbackBanner tone="warning" title="Posibles conflictos de asignación">
            <ul className="ml-4 list-disc space-y-1">
              {conflicts.map((conflict, index) => (
                <li key={`${conflict.resource}-${conflict.duty.id}-${index}`}>
                  <span className="font-semibold">{dutyConflictLabel(conflict)}</span>{" "}
                  {dutyConflictInstructions(conflict)}
                </li>
              ))}
            </ul>
            <p className="mt-1">
              Vista previa local: el servidor confirma el solapamiento al guardar. Ajusta la asignación o el horario
              antes de continuar.
            </p>
          </FeedbackBanner>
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
            error={visibleFieldErrors.routeId}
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
            error={visibleFieldErrors.vehicleId}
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
            error={visibleFieldErrors.driverId}
            optionValue={(driver) => driver.id}
            optionLabel={(driver) => `${driver.firstName} ${driver.lastName}`}
            onValueChange={(value) => update("driverId", value)}
            emptyMessage="No hay conductores activos."
            emptyAction={{ href: "/drivers/new", label: "Crear conductor" }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Inicio del turno" schemaKey="startAt" error={visibleFieldErrors.startAt}>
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

          <FormField label="Fin del turno" schemaKey="endAt" error={visibleFieldErrors.endAt}>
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
