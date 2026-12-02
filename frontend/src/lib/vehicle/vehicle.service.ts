import { Service, type HttpRequestOptions } from "@/lib/http";
import type { VehiclePayload, VehicleView } from "./vehicle.type";

export class VehicleService extends Service {
  constructor(options: HttpRequestOptions = {}) {
    super("vehicles", options);
  }

  list(): Promise<VehicleView[]> {
    return super.list() as Promise<VehicleView[]>;
  }

  getById(id: string): Promise<VehicleView> {
    return super.getById(id) as Promise<VehicleView>;
  }

  create(payload: VehiclePayload): Promise<VehicleView> {
    return super.create(payload) as Promise<VehicleView>;
  }

  update(id: string, payload: Partial<VehiclePayload>): Promise<VehicleView> {
    return super.update(id, payload) as Promise<VehicleView>;
  }

  remove(id: string): Promise<void> {
    return super.remove(id);
  }
}
