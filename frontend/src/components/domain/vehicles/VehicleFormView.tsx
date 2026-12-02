"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { useAppState } from "@/hooks/useAppState";
import { VehicleFormFields, type VehicleTextField } from "./VehicleFormFields";
import {
  initialVehicleFormState,
  toCreateVehicleInput,
  validateVehicleForm,
  type VehicleFormErrors,
  type VehicleFormState,
} from "./vehicle-form";

export function VehicleFormView() {
  const router = useRouter();
  const { addVehicle } = useAppState();
  const [values, setValues] = useState<VehicleFormState>(initialVehicleFormState);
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

  function close() {
    router.push("/vehicles");
  }

  function save() {
    const nextErrors = validateVehicleForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addVehicle(toCreateVehicleInput(values));
    router.push("/vehicles");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save();
  }

  return (
    <Drawer
      open
      title="Nuevo vehículo"
      onClose={close}
      width="sm"
      footer={
        <>
          <Button variant="secondary" onClick={close}>Cancelar</Button>
          <Button onClick={save}>Guardar vehículo</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Paragraph tone="secondary">Completa los datos del vehículo para incorporarlo a la flota.</Paragraph>
        <VehicleFormFields
          values={values}
          errors={errors}
          onTextChange={updateText}
          onActiveChange={(isActive) => setValues((current) => ({ ...current, isActive }))}
        />
      </form>
    </Drawer>
  );
}
