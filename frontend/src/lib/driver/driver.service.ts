import { Service, type HttpRequestOptions } from "@/lib/http";
import type { DriverPayload, DriverView } from "./driver.type";

export class DriverService extends Service {
  constructor(options: HttpRequestOptions = {}) {
    super("drivers", options);
  }

  list(): Promise<DriverView[]> {
    return super.list() as Promise<DriverView[]>;
  }

  getById(id: string): Promise<DriverView> {
    return super.getById(id) as Promise<DriverView>;
  }

  create(payload: DriverPayload): Promise<DriverView> {
    return super.create(payload) as Promise<DriverView>;
  }

  update(id: string, payload: Partial<DriverPayload>): Promise<DriverView> {
    return super.update(id, payload) as Promise<DriverView>;
  }

  remove(id: string): Promise<void> {
    return super.remove(id);
  }
}
