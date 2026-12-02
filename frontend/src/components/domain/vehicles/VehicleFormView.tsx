"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { useCreateVehicle, useUpdateVehicle, useVehicle } from "@/hooks/vehicles/useVehicles";
import type { VehiclePayload } from "@/lib/vehicle/vehicle.type";
import { VehicleFormFields, type VehicleTextField } from "./VehicleFormFields";
import {
  initialVehicleFormState,
  toVehicleFormState,
  toVehiclePayload,
  validateVehicleForm,
  type VehicleFormErrors,
  type VehicleFormState,
} from "./vehicle-form";

export interface VehicleFormViewProps {
  id?: string;
}

interface VehicleFormPanelProps {
  title: string;
  subtitle: string;
  saveLabel: string;
  initialValues: VehicleFormState;
  isSaving: boolean;
  saveError: boolean;
  onSave: (payload: VehiclePayload) => Promise<void>;
  onClose: () => void;
}

function VehicleFormPanel({
  title,
  subtitle,
  saveLabel,
  initialValues,
  isSaving,
  saveError,
  onSave,
  onClose,
}: VehicleFormPanelProps) {
  const [values, setValues] = useState<VehicleFormState>(initialValues);
  const [errors, setErrors] = useState<VehicleFormErrors>({});

  function updateText(key: VehicleTextField, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function save() {
    const nextErrors = validateVehicleForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await onSave(toVehiclePayload(values));
    } catch {
      // El estado de la mutación muestra el mensaje de error al usuario.
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  return (
    <Drawer
      open
      title={title}
      onClose={onClose}
      width="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={save} disabled={isSaving}>{saveLabel}</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Paragraph tone="secondary">{subtitle}</Paragraph>
        <VehicleFormFields values={values} errors={errors} onTextChange={updateText} />
        {isSaving ? (
          <p role="status" className="text-sm text-text-secondary">Guardando vehículo…</p>
        ) : null}
        {saveError ? (
          <p role="alert" className="text-sm text-status-incident-text">No se pudo guardar el vehículo.</p>
        ) : null}
      </form>
    </Drawer>
  );
}

function VehicleFormStatusDrawer({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Drawer
      open
      title={title}
      onClose={onClose}
      width="sm"
      footer={<Button variant="secondary" onClick={onClose}>Cancelar</Button>}
    >
      {children}
    </Drawer>
  );
}

function CreateVehicleForm() {
  const router = useRouter();
  const createVehicle = useCreateVehicle();

  function close() {
    router.push("/vehicles");
  }

  async function handleSave(payload: VehiclePayload) {
    try {
      await createVehicle.mutateAsync(payload);
      router.push("/vehicles");
    } catch {
      // El estado de la mutación muestra el mensaje de error al usuario.
    }
  }

  return (
    <VehicleFormPanel
      title="Nuevo vehículo"
      subtitle="Completa los datos del vehículo para incorporarlo a la flota."
      saveLabel="Guardar vehículo"
      initialValues={initialVehicleFormState}
      isSaving={createVehicle.isPending}
      saveError={createVehicle.isError}
      onSave={handleSave}
      onClose={close}
    />
  );
}

function EditVehicleForm({ id }: { id: string }) {
  const router = useRouter();
  const { data: vehicle, isPending, isError } = useVehicle(id);
  const updateVehicle = useUpdateVehicle();

  function close() {
    router.push("/vehicles");
  }

  async function handleSave(payload: VehiclePayload) {
    try {
      await updateVehicle.mutateAsync({ id, payload });
      router.push("/vehicles");
    } catch {
      // El estado de la mutación muestra el mensaje de error al usuario.
    }
  }

  if (isPending) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <p role="status" className="text-sm text-text-secondary">Cargando vehículo…</p>
      </VehicleFormStatusDrawer>
    );
  }

  if (isError) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <p role="alert" className="text-sm text-status-incident-text">No se pudo cargar el vehículo.</p>
      </VehicleFormStatusDrawer>
    );
  }

  if (!vehicle) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <p role="status" className="text-sm text-text-secondary">Vehículo no encontrado.</p>
      </VehicleFormStatusDrawer>
    );
  }

  return (
    <VehicleFormPanel
      title="Editar vehículo"
      subtitle="Actualiza los datos del vehículo registrado en la flota."
      saveLabel="Guardar cambios"
      initialValues={toVehicleFormState(vehicle)}
      isSaving={updateVehicle.isPending}
      saveError={updateVehicle.isError}
      onSave={handleSave}
      onClose={close}
    />
  );
}

export function VehicleFormView({ id }: VehicleFormViewProps) {
  return id ? <EditVehicleForm id={id} /> : <CreateVehicleForm />;
}
