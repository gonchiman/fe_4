import { describe, expect, it } from "vitest";

import {
  assignFather,
  createEmptyAssignments,
  createPairingSave,
  deserializePairingSave,
} from "@/domain/pairings";

describe("pairing plan", () => {
  it("starts with all seven mothers unassigned", () => {
    const assignments = createEmptyAssignments();

    expect(assignments).toHaveLength(7);
    expect(assignments.every(({ fatherId }) => fatherId === null)).toBe(true);
  });

  it("prevents assigning one father to two mothers", () => {
    const first = assignFather(createEmptyAssignments(), "aideen", "midir");
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const duplicate = assignFather(first.assignments, "ayra", "midir");
    expect(duplicate).toEqual({
      ok: false,
      reason: "father-already-assigned",
    });
  });

  it("round-trips a versioned save", () => {
    const assigned = assignFather(createEmptyAssignments(), "aideen", "azelle");
    expect(assigned.ok).toBe(true);
    if (!assigned.ok) return;

    const save = createPairingSave(
      assigned.assignments,
      new Date("2026-08-28T00:00:00.000Z"),
    );

    expect(deserializePairingSave(JSON.stringify(save))).toEqual(save);
  });

  it("rejects malformed or outdated saves", () => {
    expect(deserializePairingSave("not-json")).toBeNull();
    expect(
      deserializePairingSave(
        JSON.stringify({ version: 0, savedAt: "2026-08-28", assignments: [] }),
      ),
    ).toBeNull();
  });
});
