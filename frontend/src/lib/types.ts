export type { DriverPayload, DriverView } from "./driver/driver.type";
export type { VehiclePayload, VehicleView } from "./vehicle/vehicle.type";
export type { RoutePayload, RoutePointPayload, RouteView } from "./route/route.type";
export type { DutyPayload, DutyView } from "./duty/duty.type";

export type BadgeTone = "active" | "pending" | "incident" | "offline" | "info" | "brand";
export type DutyStatus = "scheduled" | "inTransit" | "completed" | "delayed" | "cancelled";
