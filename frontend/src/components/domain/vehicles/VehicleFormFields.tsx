"use client";

import { FormField } from "@/components/composed/FormField/FormField";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { VehicleFormField } from "./VehicleFormField";
import type { VehicleFormErrors, VehicleFormState } from "./vehicle-form";

export type VehicleTextField = Exclude<keyof VehicleFormState, "isActive">;

export interface VehicleFormFieldsProps {
  values: VehicleFormState;
  errors: VehicleFormErrors;
  onTextChange: (key: VehicleTextField, value: string) => void;
  onActiveChange: (next: boolean) => void;
}

export function VehicleFormFields({ values, errors, onTextChange, onActiveChange }: VehicleFormFieldsProps) {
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
      <div className="sm:col-span-2">
        <FormField label="Estado operativo" schemaKey="isActive">
          <div className="flex items-center justify-between gap-4 rounded-control border border-border-subtle px-3 py-2">
            <span className="text-sm text-text-secondary">{values.isActive ? "Activo" : "Inactivo"}</span>
            <Toggle label="Activo" checked={values.isActive} onChange={onActiveChange} />
          </div>
        </FormField>
      </div>
    </div>
  );
}
