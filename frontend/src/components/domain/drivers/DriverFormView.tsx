"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { FormField } from "@/components/composed/FormField/FormField";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Input } from "@/components/ui/Input/Input";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { useAppState } from "@/hooks/useAppState";
import type { CreateDriverInput } from "@/lib/types";

type DriverFieldName = keyof CreateDriverInput;
type DriverErrors = Partial<Record<DriverFieldName, string>>;

const initialValues: CreateDriverInput = {
  firstName: "",
  lastName: "",
  birthdate: "",
  dni: "",
  email: "",
  phoneNumber: "",
  avatar: "",
  isActive: true,
};

function validate(values: CreateDriverInput): DriverErrors {
  const errors: DriverErrors = {};

  if (!values.firstName.trim()) errors.firstName = "El nombre es obligatorio.";
  if (!values.lastName.trim()) errors.lastName = "El apellido es obligatorio.";
  if (!values.birthdate) errors.birthdate = "La fecha de nacimiento es obligatoria.";
  else if (Number.isNaN(new Date(values.birthdate).getTime())) errors.birthdate = "Introduce una fecha válida.";
  if (!values.dni.trim()) errors.dni = "La cédula es obligatoria.";
  if (!values.email.trim()) errors.email = "El correo electrónico es obligatorio.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Introduce un correo electrónico válido.";
  if (!values.phoneNumber.trim()) errors.phoneNumber = "El teléfono es obligatorio.";
  if (values.avatar.trim() && !/^https?:\/\//i.test(values.avatar.trim())) errors.avatar = "Introduce una URL válida.";

  return errors;
}

export function DriverFormView() {
  const router = useRouter();
  const { addDriver } = useAppState();
  const [values, setValues] = useState<CreateDriverInput>(initialValues);
  const [errors, setErrors] = useState<DriverErrors>({});

  function updateField<K extends DriverFieldName>(field: K, value: CreateDriverInput[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleClose() {
    router.push("/drivers");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addDriver({
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      dni: values.dni.trim(),
      email: values.email.trim().toLowerCase(),
      phoneNumber: values.phoneNumber.trim(),
      avatar: values.avatar.trim(),
    });
    router.push("/drivers");
  }

  function textField(field: Exclude<DriverFieldName, "isActive">, label: string, placeholder: string, options?: { type?: string; hint?: string }) {
    return (
      <FormField label={label} schemaKey={field} hint={options?.hint}>
        <Input
          label={label}
          hideLabel
          name={field}
          type={options?.type ?? "text"}
          placeholder={placeholder}
          value={values[field]}
          onChange={(event) => updateField(field, event.target.value)}
          error={errors[field]}
        />
      </FormField>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PageHeader
        title="Nuevo conductor"
        subtitle="Completa el formulario lateral para registrar un conductor en la flota."
      />
      <Drawer
        open
        title="Nuevo conductor"
        width="sm"
        onClose={handleClose}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Guardar conductor</Button>
          </div>
        }
      >
        <div className="space-y-5">
          {textField("firstName", "Nombre", "Carlos")}
          {textField("lastName", "Apellido", "Ramírez")}
          {textField("birthdate", "Fecha de nacimiento", "", { type: "date" })}
          {textField("dni", "Cédula", "V-12345678", { hint: "Documento de identidad del conductor." })}
          {textField("email", "Correo electrónico", "nombre@empresa.com", { type: "email" })}
          {textField("phoneNumber", "Teléfono", "+58 412 000 0000", { type: "tel" })}
          {textField("avatar", "Avatar", "https://...", { type: "url", hint: "URL de la imagen de perfil (opcional)." })}

          <FormField label="Conductor activo" schemaKey="isActive">
            <div className="flex items-center gap-3">
              <Toggle
                label="Conductor activo"
                checked={values.isActive}
                onChange={(next) => updateField("isActive", next)}
              />
              <span className="text-sm text-text-secondary">{values.isActive ? "Activo" : "Inactivo"}</span>
            </div>
          </FormField>
        </div>
      </Drawer>
    </form>
  );
}
