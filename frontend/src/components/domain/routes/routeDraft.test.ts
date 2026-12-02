import { describe, expect, it } from "vitest";
import { emptyRouteDraft } from "./routeDraft";

describe("emptyRouteDraft", () => {
  it("returns a fresh in-memory draft with no persisted state", () => {
    expect(emptyRouteDraft()).toEqual({ name: "", points: [] });
    expect(emptyRouteDraft()).not.toBe(emptyRouteDraft());
  });
});
