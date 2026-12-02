import { Service, type HttpRequestOptions } from "@/lib/http";
import type { DutyPayload, DutyView } from "./duty.type";

export class DutyService extends Service {
  constructor(options: HttpRequestOptions = {}) {
    super("duties", options);
  }

  list(): Promise<DutyView[]> {
    return super.list() as Promise<DutyView[]>;
  }

  getById(id: string): Promise<DutyView> {
    return super.getById(id) as Promise<DutyView>;
  }

  create(payload: DutyPayload): Promise<DutyView> {
    return super.create(payload) as Promise<DutyView>;
  }

  update(id: string, payload: Partial<DutyPayload>): Promise<DutyView> {
    return super.update(id, payload) as Promise<DutyView>;
  }

  remove(id: string): Promise<void> {
    return super.remove(id);
  }
}
