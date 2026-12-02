"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { FormField } from "@/components/composed/FormField/FormField";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Input } from "@/components/ui/Input/Input";
import { useCreateDriver, useDriver, useUpdateDriver } from "@/hooks/drivers/useDrivers";
import type { DriverPayload, DriverView } from "@/lib/driver/driver.type";

type DriverFieldName = keyof DriverPayload;
type DriverErrors = Partial<Record<DriverFieldName, string>>;

const initialValues: DriverPayload = {
  firstName: "",
  lastName: "",
  birthdate: "",
  dni: "",
  email: "",
  phoneNumber: "",
  avatar: "",
};

export interface DriverFormViewProps {
  id?: string;
}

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

function validate(values: DriverPayload): DriverErrors {
  const errors: DriverErrors = {};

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

export function DriverFormView({ id }: DriverFormViewProps) {
  const router = useRouter();
  const createDriver = useCreateDriver();
  const updateDriver = useUpdateDriver();
  const { data: driver, isPending: isLoadingDriver, isError: isDriverError } = useDriver(id ?? "");
  const [values, setValues] = useState<DriverPayload>(initialValues);
  const [errors, setErrors] = useState<DriverErrors>({});
  const [submitError, setSubmitError] = useState("");
  const seededId = useRef<string | null>(null);
  const isEdit = Boolean(id);
  const mutation = isEdit ? updateDriver : createDriver;
  const isBlocked = isEdit && (isLoadingDriver || isDriverError);
  const title = isEdit ? "Editar conductor" : "Nuevo conductor";
  const subtitle = isEdit
    ? "Actualiza los datos del conductor en la flota."
    : "Completa el formulario lateral para registrar un conductor en la flota.";
  const saveError = submitError || (mutation.isError ? "No se pudo guardar el conductor. Inténtalo de nuevo." : "");
  const saveLabel = mutation.isPending
    ? (isEdit ? "Guardando cambios…" : "Guardando…")
    : (isEdit ? "Guardar cambios" : "Guardar conductor");

  useEffect(() => {
    if (!id || !driver || seededId.current === id) return;
    setValues(toFormValues(driver));
    setErrors({});
    setSubmitError("");
    seededId.current = id;
  }, [id, driver]);

  function updateField<K extends DriverFieldName>(field: K, value: DriverPayload[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleClose() {
    router.push("/drivers");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBlocked) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError("");
    const payload: DriverPayload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      birthdate: values.birthdate,
      dni: values.dni.trim(),
      email: values.email.trim().toLowerCase(),
      phoneNumber: values.phoneNumber.trim(),
      avatar: values.avatar?.trim() ?? "",
    };

    try {
      if (id) {
        await updateDriver.mutateAsync({ id, payload });
        router.push(`/drivers/${id}`);
      } else {
        await createDriver.mutateAsync(payload);
        router.push("/drivers");
      }
    } catch {
      setSubmitError("No se pudo guardar el conductor. Inténtalo de nuevo.");
    }
  }

  function textField(field: DriverFieldName, label: string, placeholder: string, options?: { type?: string; hint?: string }) {
    return (
      <FormField label={label} schemaKey={field} hint={options?.hint}>
        <Input
          label={label}
          hideLabel
          name={field}
          type={options?.type ?? "text"}
          placeholder={placeholder}
          value={values[field] ?? ""}
          onChange={(event) => updateField(field, event.target.value)}
          error={errors[field]}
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
            <Button type="submit" disabled={isBlocked || mutation.isPending}>{saveLabel}</Button>
          </div>
        }
      >
        <div className="space-y-5">
          {isEdit && isLoadingDriver ? (
            <p role="status" className="text-sm text-text-secondary">Cargando datos del conductor…</p>
          ) : null}
          {isEdit && isDriverError ? (
            <p role="alert" className="text-sm text-status-incident-text">
              No se pudo cargar el conductor. Inténtalo de nuevo.
            </p>
          ) : null}
          {saveError ? <p role="alert" className="text-sm text-status-incident-text">{saveError}</p> : null}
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
