import { HttpRequest, type HttpRequestOptions } from "./HttpRequest";

export class Service extends HttpRequest {
  constructor(readonly model: string, options: HttpRequestOptions = {}) {
    super(options);
  }

  protected collectionPath(): string {
    return this.model;
  }

  protected itemPath(id: string): string {
    return this.model + "/" + encodeURIComponent(id);
  }

  list(): Promise<unknown> {
    return this.request("GET", this.collectionPath());
  }

  getById(id: string): Promise<unknown> {
    return this.request("GET", this.itemPath(id));
  }

  create(payload: unknown): Promise<unknown> {
    return this.request("POST", this.collectionPath(), { body: payload });
  }

  update(id: string, payload: unknown): Promise<unknown> {
    return this.request("PATCH", this.itemPath(id), { body: payload });
  }

  remove(id: string): Promise<void> {
    return this.request<void>("DELETE", this.itemPath(id));
  }
}
