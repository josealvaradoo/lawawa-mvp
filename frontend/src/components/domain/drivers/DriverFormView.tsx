"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { FormErrorSummary, type FormErrorItem } from "@/components/composed/FormErrorSummary/FormErrorSummary";
import { FormField } from "@/components/composed/FormField/FormField";
import { useToast } from "@/components/providers/ToastProvider";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Input } from "@/components/ui/Input/Input";
import { useCreateDriver, useDriver, useUpdateDriver } from "@/hooks/drivers/useDrivers";
import type { DriverPayload, DriverView } from "@/lib/driver/driver.type";
import { mapDriverSaveError, type DriverFieldErrors } from "./driver-error";

type DriverFieldName = keyof DriverPayload;
type ErrorOrigin = "client" | "server";
type ErrorOrigins = Partial<Record<DriverFieldName, ErrorOrigin>>;

const initialValues: DriverPayload = {
  firstName: "",
  lastName: "",
  birthdate: "",
  dni: "",
  email: "",
  phoneNumber: "",
  avatar: "",
};

const fieldLabels: Record<DriverFieldName, string> = {
  firstName: "Nombre",
  lastName: "Apellido",
  birthdate: "Fecha de nacimiento",
  dni: "Cédula",
  email: "Correo electrónico",
  phoneNumber: "Teléfono",
  avatar: "Avatar",
};

const fieldOrder = Object.keys(fieldLabels) as DriverFieldName[];

const SUCCESS_MESSAGE = "Conductor guardado correctamente.";

function toFormValues(driver: DriverView): DriverPayload {
  return {
    firstName: driver.firstName,
    lastName: driver.lastName,
    birthdate: driver.birthdate.slice(0, 10),
    dni: driver.dni,
    email: driver.email,
    phoneNumber: driver.phoneNumber,
    avatar: driver.avatar ?? "",
  };
}

function validate(values: DriverPayload): DriverFieldErrors {
  const errors: DriverFieldErrors = {};

  if (!values.firstName.trim()) errors.firstName = "El nombre es obligatorio.";
  if (!values.lastName.trim()) errors.lastName = "El apellido es obligatorio.";
  if (!values.birthdate) errors.birthdate = "La fecha de nacimiento es obligatoria.";
  else if (Number.isNaN(new Date(values.birthdate).getTime())) errors.birthdate = "Introduce una fecha válida.";
  if (!values.dni.trim()) errors.dni = "La cédula es obligatoria.";
  if (!values.email.trim()) errors.email = "El correo electrónico es obligatorio.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Introduce un correo electrónico válido.";
  if (!values.phoneNumber.trim()) errors.phoneNumber = "El teléfono es obligatorio.";
  if (values.avatar?.trim() && !/^https?:\/\//i.test(values.avatar.trim())) errors.avatar = "Introduce una URL válida.";

  return errors;
}

function originsFor(errors: DriverFieldErrors, origin: ErrorOrigin): ErrorOrigins {
  const result: ErrorOrigins = {};
  for (const field of fieldOrder) {
    if (errors[field]) result[field] = origin;
  }
  return result;
}

export interface DriverFormViewProps {
  id?: string;
}

export function DriverFormView({ id }: DriverFormViewProps) {
  const router = useRouter();
  const toast = useToast();
  const createDriver = useCreateDriver();
  const updateDriver = useUpdateDriver();
  const {
    data: driver,
    isPending: isLoadingDriver,
    isError: isDriverError,
    refetch: refetchDriver,
  } = useDriver(id ?? "");
  const [values, setValues] = useState<DriverPayload>(initialValues);
  const [errors, setErrors] = useState<DriverFieldErrors>({});
  const [errorOrigins, setErrorOrigins] = useState<ErrorOrigins>({});
  const [submitError, setSubmitError] = useState("");
  const [lastPayload, setLastPayload] = useState<DriverPayload | null>(null);
  const seededId = useRef<string | null>(null);
  const isEdit = Boolean(id);
  const mutation = isEdit ? updateDriver : createDriver;
  const isBlocked = isEdit && (isLoadingDriver || isDriverError);
  const title = isEdit ? "Editar conductor" : "Nuevo conductor";
  const subtitle = isEdit
    ? "Actualiza los datos del conductor en la flota."
    : "Completa el formulario lateral para registrar un conductor en la flota.";
  const mutationFailure = mutation.isError && !submitError ? mapDriverSaveError(mutation.error) : null;
  const displayedErrors = mutationFailure && Object.keys(mutationFailure.fieldErrors).length > 0
    ? mutationFailure.fieldErrors
    : errors;
  const displayedOrigins = mutationFailure && Object.keys(mutationFailure.fieldErrors).length > 0
    ? originsFor(mutationFailure.fieldErrors, "server")
    : errorOrigins;
  const saveError = submitError || mutationFailure?.bannerMessage || "";
  const saveLabel = mutation.isPending
    ? (isEdit ? "Guardando cambios…" : "Guardando…")
    : (isEdit ? "Guardar cambios" : "Guardar conductor");
  const errorSummary: FormErrorItem[] = fieldOrder
    .filter((field) => Boolean(displayedErrors[field]))
    .map((field) => ({
      id: `driver-${field}`,
      label: fieldLabels[field],
      message: displayedErrors[field] ?? "",
    }));

  useEffect(() => {
    if (!id || !driver || seededId.current === id) return;
    setValues(toFormValues(driver));
    setErrors({});
    setErrorOrigins({});
    setSubmitError("");
    seededId.current = id;
  }, [id, driver]);

  function updateField<K extends DriverFieldName>(field: K, value: DriverPayload[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setErrorOrigins((current) => ({ ...current, [field]: undefined }));
    setSubmitError("");
  }

  function handleClose() {
    router.push("/drivers");
  }

  async function submitPayload(payload: DriverPayload) {
    setSubmitError("");
    try {
      if (id) {
        await updateDriver.mutateAsync({ id, payload });
        router.push(`/drivers/${id}`);
      } else {
        await createDriver.mutateAsync(payload);
        router.push("/drivers");
      }
      toast.success(SUCCESS_MESSAGE);
    } catch (error) {
      const mapped = mapDriverSaveError(error);
      setErrors(mapped.fieldErrors);
      setErrorOrigins(originsFor(mapped.fieldErrors, "server"));
      setSubmitError(mapped.bannerMessage);
    }
  }

  function retrySave() {
    if (!lastPayload || mutation.isPending) return;
    void submitPayload(lastPayload);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBlocked) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setErrorOrigins(originsFor(nextErrors, "client"));
    if (Object.keys(nextErrors).length > 0) return;

    const payload: DriverPayload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      birthdate: values.birthdate,
      dni: values.dni.trim(),
      email: values.email.trim().toLowerCase(),
      phoneNumber: values.phoneNumber.trim(),
      avatar: values.avatar?.trim() ?? "",
    };
    setLastPayload(payload);
    void submitPayload(payload);
  }

  function textField(field: DriverFieldName, label: string, placeholder: string, options?: { type?: string; hint?: string }) {
    const message = displayedErrors[field];
    const controlId = `driver-${field}`;

    return (
      <FormField
        label={label}
        schemaKey={field}
        hint={options?.hint}
        controlId={controlId}
        error={displayedOrigins[field] === "server" ? message : undefined}
      >
        <Input
          id={controlId}
          label={label}
          hideLabel
          name={field}
          type={options?.type ?? "text"}
          placeholder={placeholder}
          value={values[field] ?? ""}
          onChange={(event) => updateField(field, event.target.value)}
          error={displayedOrigins[field] === "client" ? message : undefined}
        />
      </FormField>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PageHeader title={title} subtitle={subtitle} />
      <Drawer
        open
        title={title}
        width="sm"
        onClose={handleClose}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
            <Button type="submit" busy={mutation.isPending} disabled={isBlocked}>{saveLabel}</Button>
          </div>
        }
      >
        <div className="space-y-5">
          {isEdit && isLoadingDriver ? (
            <FeedbackBanner tone="loading" title="Cargando datos del conductor…" onRetry={() => void refetchDriver()}>
              Estamos obteniendo la ficha del conductor.
            </FeedbackBanner>
          ) : null}
          {isEdit && isDriverError ? (
            <FeedbackBanner tone="error" title="No se pudo cargar el conductor." onRetry={() => void refetchDriver()}>
              Revisa la conexión e inténtalo de nuevo.
            </FeedbackBanner>
          ) : null}
          {saveError ? (
            <FeedbackBanner tone="error" title="Conductor no guardado" onRetry={lastPayload ? retrySave : undefined}>
              {saveError}
            </FeedbackBanner>
          ) : null}
          <FormErrorSummary errors={errorSummary} />
          {textField("firstName", "Nombre", "Carlos")}
          {textField("lastName", "Apellido", "Ramírez")}
          {textField("birthdate", "Fecha de nacimiento", "", { type: "date" })}
          {textField("dni", "Cédula", "V-12345678", { hint: "Documento de identidad del conductor." })}
          {textField("email", "Correo electrónico", "nombre@empresa.com", { type: "email" })}
          {textField("phoneNumber", "Teléfono", "+58 412 000 0000", { type: "tel" })}
          {textField("avatar", "Avatar", "https://...", { type: "url", hint: "URL de la imagen de perfil (opcional)." })}
        </div>
      </Drawer>
    </form>
  );
}
