export interface RoutePointPayload {
  x: number;
  y: number;
}

export interface RoutePayload {
  name: string;
  points: RoutePointPayload[];
}

export interface RouteView {
  id: string;
  name: string;
  points: RoutePointPayload[];
  isActive: boolean;
}
