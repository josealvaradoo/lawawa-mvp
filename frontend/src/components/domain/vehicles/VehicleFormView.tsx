"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { FormErrorSummary, type FormErrorItem } from "@/components/composed/FormErrorSummary/FormErrorSummary";
import { ToastProvider, useToast } from "@/components/providers/ToastProvider";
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
import {
  mapVehicleServerError,
  VEHICLE_FIELD_LABELS,
  VEHICLE_SAVE_ERROR_MESSAGE,
  type VehicleServerField,
} from "./vehicle-error";

export interface VehicleFormViewProps {
  id?: string;
}

const FORM_FIELD_LABELS: Record<keyof VehicleFormState, string> = {
  name: "Nombre",
  brand: "Marca",
  model: "Modelo",
  plate: "Placa",
  maxPassengers: "Capacidad máxima",
  color: "Color",
};

const SERVER_FIELD_TO_FORM_FIELD: Partial<Record<VehicleServerField, keyof VehicleFormState>> = {
  name: "name",
  brand: "brand",
  model: "model",
  plate: "plate",
  maxPassengers: "maxPassengers",
  capacity: "maxPassengers",
  color: "color",
};

interface VehicleFormPanelProps {
  title: string;
  subtitle: string;
  saveLabel: string;
  initialValues: VehicleFormState;
  isSaving: boolean;
  onSave: (payload: VehiclePayload) => Promise<void>;
  onClose: () => void;
}

function VehicleFormPanel({
  title,
  subtitle,
  saveLabel,
  initialValues,
  isSaving,
  onSave,
  onClose,
}: VehicleFormPanelProps) {
  const [values, setValues] = useState<VehicleFormState>(initialValues);
  const [errors, setErrors] = useState<VehicleFormErrors>({});
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<VehiclePayload | null>(null);

  function updateText(key: VehicleTextField, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    setBannerMessage(null);
  }

  function showServerError(error: unknown) {
    const { fieldErrors, bannerMessage: genericMessage } = mapVehicleServerError(error);
    const mappedErrors: VehicleFormErrors = {};
    const unsupportedMessages: string[] = [];

    for (const [field, message] of Object.entries(fieldErrors) as [VehicleServerField, string][]) {
      const formField = SERVER_FIELD_TO_FORM_FIELD[field];
      if (formField) {
        mappedErrors[formField] = message;
      } else {
        unsupportedMessages.push(`${VEHICLE_FIELD_LABELS[field]}: ${message}`);
      }
    }

    setErrors((current) => ({ ...current, ...mappedErrors }));
    const messages = [genericMessage, ...unsupportedMessages].filter((message): message is string => Boolean(message));
    setBannerMessage(messages.length > 0 ? messages.join(" ") : null);
  }

  async function persist(payload: VehiclePayload) {
    setLastPayload(payload);
    try {
      await onSave(payload);
    } catch (error) {
      showServerError(error);
    }
  }

  async function save() {
    if (isSaving) return;

    const nextErrors = validateVehicleForm(values);
    setErrors(nextErrors);
    setBannerMessage(null);
    if (Object.keys(nextErrors).length > 0) return;

    await persist(toVehiclePayload(values));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  const summaryErrors: FormErrorItem[] = (Object.keys(FORM_FIELD_LABELS) as (keyof VehicleFormState)[])
    .filter((field) => Boolean(errors[field]))
    .map((field) => ({ id: field, label: FORM_FIELD_LABELS[field], message: errors[field]! }));

  return (
    <Drawer
      open
      title={title}
      onClose={onClose}
      width="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button busy={isSaving} onClick={() => void save()}>{saveLabel}</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Paragraph tone="secondary">{subtitle}</Paragraph>
        <FormErrorSummary errors={summaryErrors} />
        {bannerMessage ? (
          <FeedbackBanner tone="error" onRetry={lastPayload ? () => void persist(lastPayload) : undefined}>
            {bannerMessage}
          </FeedbackBanner>
        ) : null}
        <VehicleFormFields values={values} errors={errors} onTextChange={updateText} />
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
  const toast = useToast();
  const createVehicle = useCreateVehicle();

  function close() {
    router.push("/vehicles");
  }

  async function handleSave(payload: VehiclePayload) {
    await createVehicle.mutateAsync(payload);
    toast.success("Vehículo creado correctamente.");
    router.push("/vehicles");
  }

  return (
    <VehicleFormPanel
      title="Nuevo vehículo"
      subtitle="Completa los datos del vehículo para incorporarlo a la flota."
      saveLabel="Guardar vehículo"
      initialValues={initialVehicleFormState}
      isSaving={createVehicle.isPending}
      onSave={handleSave}
      onClose={close}
    />
  );
}

function EditVehicleForm({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { data: vehicle, isPending, isError, refetch } = useVehicle(id);
  const updateVehicle = useUpdateVehicle();

  function close() {
    router.push("/vehicles");
  }

  async function handleSave(payload: VehiclePayload) {
    await updateVehicle.mutateAsync({ id, payload });
    toast.success("Vehículo actualizado correctamente.");
    router.push("/vehicles");
  }

  if (isPending) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <FeedbackBanner tone="loading">Cargando vehículo…</FeedbackBanner>
      </VehicleFormStatusDrawer>
    );
  }

  if (isError) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <FeedbackBanner tone="error" onRetry={() => void refetch()}>
          {VEHICLE_SAVE_ERROR_MESSAGE.replace("guardar", "cargar")}
        </FeedbackBanner>
      </VehicleFormStatusDrawer>
    );
  }

  if (!vehicle) {
    return (
      <VehicleFormStatusDrawer title="Editar vehículo" onClose={close}>
        <FeedbackBanner tone="info">Vehículo no encontrado.</FeedbackBanner>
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
      onSave={handleSave}
      onClose={close}
    />
  );
}

export function VehicleFormView({ id }: VehicleFormViewProps) {
  return (
    <ToastProvider>
      {id ? <EditVehicleForm id={id} /> : <CreateVehicleForm />}
    </ToastProvider>
  );
}
