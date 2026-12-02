"use client";

import { createContext, useCallback, useMemo, useState, type ReactNode } from "react";
import { drivers as seedDrivers, vehicles as seedVehicles, routes as seedRoutes, duties as seedDuties } from "@/lib/mock-data";
import type { CreateDriverInput, CreateDutyInput, CreateRouteInput, CreateVehicleInput, Driver, Duty, Route, RoutePoint, Vehicle } from "@/lib/types";

interface AppStateValue {
  drivers: Driver[];
  vehicles: Vehicle[];
  routes: Route[];
  duties: Duty[];
  addDriver: (input: CreateDriverInput) => Driver;
  updateDriver: (id: string, patch: Partial<CreateDriverInput>) => void;
  removeDriver: (id: string) => void;
  addVehicle: (input: CreateVehicleInput) => Vehicle;
  updateVehicle: (id: string, patch: Partial<CreateVehicleInput>) => void;
  removeVehicle: (id: string) => void;
  addRoute: (input: CreateRouteInput) => Route;
  updateRoute: (id: string, patch: Partial<CreateRouteInput>) => void;
  removeRoute: (id: string) => void;
  addRoutePoint: (id: string, point: RoutePoint) => void;
  addDuty: (input: CreateDutyInput) => Duty;
  updateDuty: (id: string, patch: Partial<CreateDutyInput>) => void;
  removeDuty: (id: string) => void;
}

export const AppStateContext = createContext<AppStateValue | null>(null);

function createId(prefix: string): string {
  const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return prefix + "-" + random.slice(0, 8).toUpperCase();
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [drivers, setDrivers] = useState<Driver[]>(seedDrivers);
  const [vehicles, setVehicles] = useState<Vehicle[]>(seedVehicles);
  const [routes, setRoutes] = useState<Route[]>(seedRoutes);
  const [duties, setDuties] = useState<Duty[]>(seedDuties);

  const addDriver = useCallback((input: CreateDriverInput) => {
    const next = { ...input, id: createId("DRV") };
    setDrivers((current) => [...current, next]);
    return next;
  }, []);

  const updateDriver = useCallback((id: string, patch: Partial<CreateDriverInput>) => {
    setDrivers((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const removeDriver = useCallback((id: string) => {
    setDrivers((current) => current.filter((item) => item.id !== id));
  }, []);

  const addVehicle = useCallback((input: CreateVehicleInput) => {
    const next = { ...input, id: createId("VEH") };
    setVehicles((current) => [...current, next]);
    return next;
  }, []);

  const updateVehicle = useCallback((id: string, patch: Partial<CreateVehicleInput>) => {
    setVehicles((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const removeVehicle = useCallback((id: string) => {
    setVehicles((current) => current.filter((item) => item.id !== id));
  }, []);

  const addRoute = useCallback((input: CreateRouteInput) => {
    const next = { ...input, id: createId("RT") };
    setRoutes((current) => [...current, next]);
    return next;
  }, []);

  const updateRoute = useCallback((id: string, patch: Partial<CreateRouteInput>) => {
    setRoutes((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const removeRoute = useCallback((id: string) => {
    setRoutes((current) => current.filter((item) => item.id !== id));
  }, []);

  const addRoutePoint = useCallback((id: string, point: RoutePoint) => {
    setRoutes((current) => current.map((item) => (item.id === id ? { ...item, points: [...item.points, point] } : item)));
  }, []);

  const addDuty = useCallback((input: CreateDutyInput) => {
    const next = { ...input, id: createId("DT") };
    setDuties((current) => [...current, next]);
    return next;
  }, []);

  const updateDuty = useCallback((id: string, patch: Partial<CreateDutyInput>) => {
    setDuties((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const removeDuty = useCallback((id: string) => {
    setDuties((current) => current.filter((item) => item.id !== id));
  }, []);

  const value = useMemo<AppStateValue>(() => ({
    drivers, vehicles, routes, duties,
    addDriver, updateDriver, removeDriver,
    addVehicle, updateVehicle, removeVehicle,
    addRoute, updateRoute, removeRoute, addRoutePoint,
    addDuty, updateDuty, removeDuty,
  }), [drivers, vehicles, routes, duties, addDriver, updateDriver, removeDriver, addVehicle, updateVehicle, removeVehicle, addRoute, updateRoute, removeRoute, addRoutePoint, addDuty, updateDuty, removeDuty]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}
