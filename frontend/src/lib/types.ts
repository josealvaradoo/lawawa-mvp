export interface Driver {
  id: string;
  firstName: string;
  lastName: string;
  birthdate: string;
  dni: string;
  email: string;
  phoneNumber: string;
  avatar: string;
  isActive: boolean;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: number;
  color: string;
  isActive: boolean;
}

export interface RoutePoint {
  x: number;
  y: number;
}

export interface Route {
  id: string;
  name: string;
  points: RoutePoint[];
  isActive: boolean;
}

export interface Duty {
  id: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  startAt: string;
  endAt: string;
  isActive: boolean;
}

export type EntityId = string;
export type CreateDriverInput = Omit<Driver, "id">;
export type CreateVehicleInput = Omit<Vehicle, "id">;
export type CreateRouteInput = Omit<Route, "id">;
export type CreateDutyInput = Omit<Duty, "id">;

export type BadgeTone = "active" | "pending" | "incident" | "offline" | "info" | "brand";
export type DutyStatus = "scheduled" | "inTransit" | "completed" | "delayed" | "cancelled";
