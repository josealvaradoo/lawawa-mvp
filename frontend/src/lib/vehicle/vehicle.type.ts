export interface VehiclePayload {
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: number;
  color: string;
}

export interface VehicleView {
  id: string;
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: number;
  color: string;
  isActive: boolean;
}
