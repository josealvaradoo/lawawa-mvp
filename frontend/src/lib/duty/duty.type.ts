export interface DutyPayload {
  routeId: string;
  vehicleId: string;
  driverId: string;
  startAt: string;
  endAt: string;
}

export interface DutyView {
  id: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  routeName: string;
  vehicleName: string;
  driverName: string;
  startAt: string;
  endAt: string;
  isActive: boolean;
}
