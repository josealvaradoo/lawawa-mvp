import { describe, expect, it } from "vitest";
import type { DutyView } from "@/lib/duty/duty.type";
import { dutyConflictInstructions, dutyConflictLabel, findDutyConflicts } from "./duty-conflicts";

const base: DutyView = {
  id: "d1",
  routeId: "r1",
  vehicleId: "v1",
  driverId: "p1",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T07:00:00.000Z",
  endAt: "2026-05-23T09:00:00.000Z",
  isActive: true,
};

function duty(overrides: Partial<DutyView>): DutyView {
  return { ...base, ...overrides };
}

const candidate = {
  id: "edit",
  vehicleId: "v1",
  driverId: "p1",
  startAt: "2026-05-23T08:00:00.000Z",
  endAt: "2026-05-23T10:00:00.000Z",
};

describe("findDutyConflicts", () => {
  it("no reports touching intervals as overlapping", () => {
    const duties = [
      duty({ id: "d-ends-at-start", startAt: candidate.startAt, endAt: "2026-05-23T08:00:00.000Z" }),
      duty({ id: "d-starts-at-end", driverId: "p2", startAt: candidate.endAt, endAt: "2026-05-23T11:00:00.000Z" }),
    ];

    expect(findDutyConflicts(duties, candidate)).toEqual([]);
  });

  it("uses half-open intervals for partial overlaps", () => {
    const duties = [
      duty({ id: "d1", driverId: "p2", startAt: "2026-05-23T07:59:59.000Z", endAt: "2026-05-23T08:00:01.000Z" }),
      duty({ id: "d2", driverId: "p2", startAt: "2026-05-23T09:59:59.000Z", endAt: "2026-05-23T10:00:01.000Z" }),
    ];

    expect(findDutyConflicts(duties, candidate).map((conflict) => conflict.duty.id)).toEqual(["d1", "d2"]);
  });

  it("excludes the duty being edited", () => {
    const duties = [
      duty({ id: "edit", startAt: "2026-05-23T08:30:00.000Z", endAt: "2026-05-23T09:30:00.000Z" }),
      duty({ id: "d2", driverId: "p2", startAt: "2026-05-23T11:00:00.000Z", endAt: "2026-05-23T12:00:00.000Z" }),
    ];

    expect(findDutyConflicts(duties, candidate)).toEqual([]);
  });

  it("ignores inactive duties and an inactive candidate", () => {
    const overlapping = duty({ id: "d1", startAt: "2026-05-23T08:30:00.000Z", endAt: "2026-05-23T09:30:00.000Z" });

    expect(findDutyConflicts([{ ...overlapping, isActive: false }], candidate)).toEqual([]);
    expect(findDutyConflicts([overlapping], { ...candidate, isActive: false })).toEqual([]);
  });

  it("checks the vehicle before the driver and returns duty plus resource", () => {
    const duties = [
      duty({ id: "driver-conflict", vehicleId: "v2", startAt: "2026-05-23T08:30:00.000Z", endAt: "2026-05-23T09:00:00.000Z" }),
      duty({ id: "vehicle-conflict", driverId: "p2", startAt: "2026-05-23T09:00:00.000Z", endAt: "2026-05-23T09:30:00.000Z" }),
    ];

    expect(findDutyConflicts(duties, candidate)).toEqual([
      { resource: "vehicle", duty: duties[1] },
      { resource: "driver", duty: duties[0] },
    ]);
  });

  it("reports both resources when a single active duty matches both", () => {
    const overlapping = duty({ id: "d1", startAt: "2026-05-23T08:30:00.000Z", endAt: "2026-05-23T09:30:00.000Z" });

    expect(findDutyConflicts([overlapping], candidate).map((entry) => entry.resource)).toEqual(["vehicle", "driver"]);
  });

  it("ignores invalid windows", () => {
    const duties = [
      duty({ id: "d1", startAt: "2026-05-23T10:00:00.000Z", endAt: "2026-05-23T08:00:00.000Z" }),
    ];

    expect(findDutyConflicts(duties, candidate)).toEqual([]);
    expect(findDutyConflicts(duties, { ...candidate, startAt: "not-a-date" })).toEqual([]);
  });
});

describe("duty conflict copy", () => {
  it("names the resource, the conflicting duty and the correction in Spanish", () => {
    const conflict = { resource: "vehicle" as const, duty: duty({ id: "d7" }) };

    expect(dutyConflictLabel(conflict)).toBe("Posible solapamiento de vehículo con el turno d7");
    expect(dutyConflictInstructions(conflict)).toBe(
      "Cambia el vehículo o ajusta el horario para evitar el solapamiento con el turno d7.",
    );
  });
});
