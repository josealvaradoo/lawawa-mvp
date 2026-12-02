"use client";

import { VehicleFormField } from "./VehicleFormField";
import type { VehicleFormErrors, VehicleFormState } from "./vehicle-form";

export type VehicleTextField = keyof VehicleFormState;

export interface VehicleFormFieldsProps {
  values: VehicleFormState;
  errors: VehicleFormErrors;
  onTextChange: (key: VehicleTextField, value: string) => void;
}

export function VehicleFormFields({ values, errors, onTextChange }: VehicleFormFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <VehicleFormField
        label="Nombre"
        schemaKey="name"
        value={values.name}
        error={errors.name}
        onChange={(value) => onTextChange("name", value)}
      />
      <VehicleFormField
        label="Marca"
        schemaKey="brand"
        value={values.brand}
        error={errors.brand}
        onChange={(value) => onTextChange("brand", value)}
      />
      <VehicleFormField
        label="Modelo"
        schemaKey="model"
        value={values.model}
        error={errors.model}
        onChange={(value) => onTextChange("model", value)}
      />
      <VehicleFormField
        label="Placa"
        schemaKey="plate"
        value={values.plate}
        error={errors.plate}
        hint="Se normaliza en mayúsculas."
        mono
        uppercase
        onChange={(value) => onTextChange("plate", value)}
      />
      <VehicleFormField
        label="Capacidad máxima"
        schemaKey="maxPassengers"
        type="number"
        min={1}
        value={values.maxPassengers}
        error={errors.maxPassengers}
        onChange={(value) => onTextChange("maxPassengers", value)}
      />
      <VehicleFormField
        label="Color"
        schemaKey="color"
        value={values.color}
        error={errors.color}
        onChange={(value) => onTextChange("color", value)}
      />
    </div>
  );
}
