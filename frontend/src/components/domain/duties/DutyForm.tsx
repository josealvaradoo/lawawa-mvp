"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { FormField } from "@/components/composed/FormField/FormField";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { useAppState } from "@/hooks/useAppState";
import { driverFullName, vehicleLabel } from "@/lib/domain";
import type { CreateDutyInput, Duty } from "@/lib/types";
import { hasOverlappingDuty, VEHICLE_OVERLAP_MESSAGE } from "./duty-overlap";

export interface DutyFormProps {
  onCancel: () => void;
  onSaved?: (duty: Duty) => void;
}

const controlClass =
  "mt-1 h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary";

export function DutyForm({ onCancel, onSaved }: DutyFormProps) {
  const { drivers, vehicles, routes, duties, addDuty } = useAppState();
  const [form, setForm] = useState<CreateDutyInput>(() => ({
    routeId: routes[0]?.id ?? "",
    vehicleId: vehicles[0]?.id ?? "",
    driverId: drivers[0]?.id ?? "",
    startAt: "",
    endAt: "",
    isActive: true,
  }));
  const [savedDutyId, setSavedDutyId] = useState<string | null>(null);

  const start = Date.parse(form.startAt);
  const end = Date.parse(form.endAt);
  const hasWindow = Boolean(form.startAt && form.endAt) && Number.isFinite(start) && Number.isFinite(end);
  const invalidRange = hasWindow && end <= start;
  const overlap = hasOverlappingDuty(duties, form.vehicleId, form.startAt, form.endAt, savedDutyId ?? undefined);
  const hasRequired = Boolean(form.routeId && form.vehicleId && form.driverId && form.startAt && form.endAt);
  const canSave = hasRequired && hasWindow && !invalidRange && !overlap;

  function update<K extends keyof CreateDutyInput>(key: K, value: CreateDutyInput[K]) {
    setSavedDutyId(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!canSave) return;
    const duty = addDuty(form);
    setSavedDutyId(duty.id);
    onSaved?.(duty);
  }

  return (
    <Drawer
      open
      title="Nuevo turno"
      onClose={onCancel}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
          <Button type="button" onClick={() => save()}>Guardar turno</Button>
        </div>
      }
    >
      <form className="space-y-5" onSubmit={save}>
        <Paragraph>Asigna una ruta, un vehículo y un conductor a una ventana horaria concreta.</Paragraph>

        {overlap ? <p role="alert" className="rounded-control bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text">{VEHICLE_OVERLAP_MESSAGE}</p> : null}
        {invalidRange ? <p role="alert" className="rounded-control bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text">La hora de fin debe ser posterior a la hora de inicio.</p> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Ruta" schemaKey="routeId" hint="Ruta que atenderá el turno.">
            <select
              id="routeId"
              name="routeId"
              aria-label="Ruta"
              required
              className={controlClass}
              value={form.routeId}
              onChange={(event) => update("routeId", event.target.value)}
            >
              <option value="">Selecciona una ruta</option>
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.name}{route.isActive ? "" : " (inactiva)"}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Vehículo" schemaKey="vehicleId" hint="Se valida que no tenga otro turno solapado.">
            <select
              id="vehicleId"
              name="vehicleId"
              aria-label="Vehículo"
              required
              className={controlClass}
              value={form.vehicleId}
              onChange={(event) => update("vehicleId", event.target.value)}
            >
              <option value="">Selecciona un vehículo</option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicleLabel(vehicle)} · {vehicle.plate}{vehicle.isActive ? "" : " (inactivo)"}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Conductor" schemaKey="driverId" hint="Conductor responsable del servicio.">
            <select
              id="driverId"
              name="driverId"
              aria-label="Conductor"
              required
              className={controlClass}
              value={form.driverId}
              onChange={(event) => update("driverId", event.target.value)}
            >
              <option value="">Selecciona un conductor</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driverFullName(driver)} · {driver.dni}{driver.isActive ? "" : " (inactivo)"}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Activo" schemaKey="isActive" hint="Los turnos inactivos no bloquean la agenda.">
            <div className="mt-2">
              <Toggle
                label="Activo"
                checked={form.isActive}
                onChange={(next) => update("isActive", next)}
              />
            </div>
          </FormField>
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
