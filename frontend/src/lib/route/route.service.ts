import { Service, type HttpRequestOptions } from "@/lib/http";
import type { RoutePayload, RouteView } from "./route.type";

export class RouteService extends Service {
  constructor(options: HttpRequestOptions = {}) {
    super("routes", options);
  }

  list(): Promise<RouteView[]> {
    return super.list() as Promise<RouteView[]>;
  }

  getById(id: string): Promise<RouteView> {
    return super.getById(id) as Promise<RouteView>;
  }

  create(payload: RoutePayload): Promise<RouteView> {
    return super.create(payload) as Promise<RouteView>;
  }

  update(id: string, payload: Partial<RoutePayload>): Promise<RouteView> {
    return super.update(id, payload) as Promise<RouteView>;
  }

  remove(id: string): Promise<void> {
    return super.remove(id);
  }
}
