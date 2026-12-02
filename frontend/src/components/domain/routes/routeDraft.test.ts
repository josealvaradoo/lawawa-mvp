import { beforeEach, describe, expect, it } from "vitest";
import { clearRouteDraft, emptyRouteDraft, readRouteDraft, writeRouteDraft } from "./routeDraft";

const STORAGE_KEY = "wawa.route.draft";

beforeEach(() => {
  window.sessionStorage.clear();
});

describe("create route draft", () => {
  it("returns an empty draft when there is nothing stored", () => {
    expect(readRouteDraft()).toEqual({ name: "", points: [] });
    expect(emptyRouteDraft()).toEqual({ name: "", points: [] });
    expect(emptyRouteDraft()).not.toBe(emptyRouteDraft());
  });

  it("reads the stored name and only valid finite points", () => {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      name: "Ruta norte",
      points: [
        { x: 1, y: 2 },
        { x: "no", y: 3 },
        { x: Number.POSITIVE_INFINITY, y: 4 },
      ],
    }));

    expect(readRouteDraft()).toEqual({
      name: "Ruta norte",
      points: [{ x: 1, y: 2 }],
    });
  });

  it("falls back to an empty draft for malformed storage", () => {
    window.sessionStorage.setItem(STORAGE_KEY, "{no es json");
    expect(readRouteDraft()).toEqual(emptyRouteDraft());

    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ name: 7, points: "nope" }));
    expect(readRouteDraft()).toEqual(emptyRouteDraft());
  });

  it("writes the complete draft and clears it", () => {
    const draft = { name: "Ruta norte", points: [{ x: 10.35, y: -68.15 }] };

    writeRouteDraft(draft);
    expect(JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "{}")).toEqual(draft);
    expect(readRouteDraft()).toEqual(draft);

    clearRouteDraft();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(readRouteDraft()).toEqual(emptyRouteDraft());
  });
});
