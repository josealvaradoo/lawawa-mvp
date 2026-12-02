import type { CreateVehicleInput } from "@/lib/types";
import { normalizePlate } from "./vehicle-presentation";

export interface VehicleFormState {
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: string;
  color: string;
  isActive: boolean;
}

export type VehicleFormErrors = Partial<Record<keyof VehicleFormState, string>>;

export const initialVehicleFormState: VehicleFormState = {
  name: "",
  brand: "",
  model: "",
  plate: "",
  maxPassengers: "1",
  color: "",
  isActive: true,
};

export function validateVehicleForm(values: VehicleFormState): VehicleFormErrors {
  const errors: VehicleFormErrors = {};

  if (!values.name.trim()) errors.name = "El nombre es obligatorio.";
  if (!values.brand.trim()) errors.brand = "La marca es obligatoria.";
  if (!values.model.trim()) errors.model = "El modelo es obligatorio.";
  if (!values.plate.trim()) errors.plate = "La placa es obligatoria.";
  if (!values.color.trim()) errors.color = "El color es obligatorio.";

  const capacity = Number(values.maxPassengers);
  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.maxPassengers = "La capacidad debe ser un número entero mayor que cero.";
  }

  return errors;
}

export function toCreateVehicleInput(values: VehicleFormState): CreateVehicleInput {
  return {
    name: values.name.trim(),
    brand: values.brand.trim(),
    model: values.model.trim(),
    plate: normalizePlate(values.plate),
    maxPassengers: Number(values.maxPassengers),
    color: values.color.trim(),
    isActive: values.isActive,
  };
}
