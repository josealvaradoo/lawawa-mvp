import { describe, expect, it, vi } from "vitest";
import { HttpError, HttpRequest } from "./HttpRequest";

function jsonResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    json: vi.fn().mockResolvedValue(data),
    text: vi.fn().mockResolvedValue(JSON.stringify(data)),
  } as unknown as Response;
}

describe("HttpRequest", () => {
  it("builds URLs from base URL, path and query params", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([{ id: "1" }]));
    const http = new HttpRequest({ baseUrl: "http://api.test", fetcher });

    await http.request("GET", "drivers", { params: { active: true, page: 2 } });

    expect(fetcher).toHaveBeenCalledWith("http://api.test/drivers?active=true&page=2", expect.objectContaining({ method: "GET" }));
  });

  it("keeps same-origin API paths relative", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));
    const http = new HttpRequest({ baseUrl: "/api", fetcher });

    await http.request("GET", "drivers", { params: { all: true } });

    expect(fetcher).toHaveBeenCalledWith("/api/drivers?all=true", expect.objectContaining({ method: "GET" }));
  });

  it("serializes POST bodies as JSON", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }));
    const http = new HttpRequest({ baseUrl: "http://api.test", fetcher });

    await http.request("POST", "drivers", { body: { firstName: "Elena" } });

    expect(fetcher).toHaveBeenCalledWith("http://api.test/drivers", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ firstName: "Elena" }),
      headers: expect.objectContaining({ "content-type": "application/json" }),
    }));
  });

  it("throws HttpError with status and response body on failures", async () => {
    const response = {
      ok: false,
      status: 409,
      headers: new Headers({ "content-type": "application/json" }),
      text: vi.fn().mockResolvedValue(JSON.stringify({ message: "Overlap" })),
    } as unknown as Response;
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response);
    const http = new HttpRequest({ baseUrl: "http://api.test", fetcher });

    await expect(http.request("POST", "duties", { body: {} })).rejects.toMatchObject({
      name: "HttpError",
      status: 409,
      body: JSON.stringify({ message: "Overlap" }),
    });
    expect(HttpError).toBeDefined();
  });

  it("returns undefined for 204 responses", async () => {
    const response = {
      ok: true,
      status: 204,
      headers: new Headers(),
      text: vi.fn(),
    } as unknown as Response;
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response);
    const http = new HttpRequest({ baseUrl: "http://api.test", fetcher });

    await expect(http.request("DELETE", "drivers/1")).resolves.toBeUndefined();
  });
});
