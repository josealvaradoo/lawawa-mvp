import { normalizePlate } from "./vehicle-presentation";
import type { VehiclePayload, VehicleView } from "@/lib/vehicle/vehicle.type";

export interface VehicleFormState {
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: string;
  color: string;
}

export type VehicleFormErrors = Partial<Record<keyof VehicleFormState, string>>;

export const initialVehicleFormState: VehicleFormState = {
  name: "",
  brand: "",
  model: "",
  plate: "",
  maxPassengers: "1",
  color: "",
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

export function toVehicleFormState(vehicle: VehicleView): VehicleFormState {
  return {
    name: vehicle.name,
    brand: vehicle.brand,
    model: vehicle.model,
    plate: vehicle.plate,
    maxPassengers: String(vehicle.maxPassengers),
    color: vehicle.color,
  };
}

export function toVehiclePayload(values: VehicleFormState): VehiclePayload {
  return {
    name: values.name.trim(),
    brand: values.brand.trim(),
    model: values.model.trim(),
    plate: normalizePlate(values.plate),
    maxPassengers: Number(values.maxPassengers),
    color: values.color.trim(),
  };
}
