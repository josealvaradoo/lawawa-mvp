export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface HttpRequestOptions {
  baseUrl?: string;
  fetcher?: typeof fetch;
}

export interface HttpRequestCallOptions {
  body?: unknown;
  params?: Record<string, string | number | boolean | null | undefined>;
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
    readonly url: string,
  ) {
    super("HTTP " + status + " for " + url);
    this.name = "HttpError";
  }
}

export class HttpRequest {
  protected readonly baseUrl: string;
  protected readonly fetcher: typeof fetch;

  constructor(options: HttpRequestOptions = {}) {
    const configured = options.baseUrl ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:3000/api";
    this.baseUrl = configured.replace(/\/+$/, "");
    const fetcher = options.fetcher ?? globalThis.fetch;
    this.fetcher = (input: RequestInfo | URL, init?: RequestInit) => fetcher(input, init);
  }

  protected buildUrl(path: string, params?: HttpRequestCallOptions["params"]): string {
    const url = new URL(this.baseUrl + "/" + path.replace(/^\/+/, ""));
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
    return url.toString();
  }

  async request<T>(method: HttpMethod, path: string, options: HttpRequestCallOptions = {}): Promise<T> {
    const url = this.buildUrl(path, options.params);
    const hasBody = options.body !== undefined;
    const response = await this.fetcher(url, {
      method,
      headers: hasBody ? { "content-type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      throw new HttpError(response.status, await response.text(), url);
    }
    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return (await response.json()) as T;
    }
    return (await response.text()) as T;
  }
}
