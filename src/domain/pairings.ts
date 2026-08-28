import { z } from "zod";

import {
  FATHER_IDS,
  MOTHER_IDS,
  fatherIdSchema,
  motherIdSchema,
  type FatherId,
  type MotherId,
} from "@/domain/characters";

export const PAIRING_SAVE_VERSION = 1 as const;

export const pairingAssignmentSchema = z.object({
  motherId: motherIdSchema,
  fatherId: fatherIdSchema.nullable(),
});

const pairingSaveBaseSchema = z.object({
  version: z.literal(PAIRING_SAVE_VERSION),
  savedAt: z.iso.datetime(),
  assignments: z.array(pairingAssignmentSchema).length(MOTHER_IDS.length),
});

export const pairingSaveSchema = pairingSaveBaseSchema.superRefine(
  ({ assignments }, context) => {
    const motherIds = assignments.map(({ motherId }) => motherId);
    const fatherIds = assignments
      .map(({ fatherId }) => fatherId)
      .filter((fatherId): fatherId is FatherId => fatherId !== null);

    if (new Set(motherIds).size !== MOTHER_IDS.length) {
      context.addIssue({
        code: "custom",
        message: "母親はそれぞれ1回ずつ必要です。",
        path: ["assignments"],
      });
    }

    if (new Set(fatherIds).size !== fatherIds.length) {
      context.addIssue({
        code: "custom",
        message: "同じ父親を複数へ割り当てることはできません。",
        path: ["assignments"],
      });
    }
  },
);

export type PairingAssignment = z.infer<typeof pairingAssignmentSchema>;
export type PairingSave = z.infer<typeof pairingSaveSchema>;

export type AssignFatherResult =
  | { ok: true; assignments: PairingAssignment[] }
  | { ok: false; reason: "father-already-assigned" };

export function createEmptyAssignments(): PairingAssignment[] {
  return MOTHER_IDS.map((motherId) => ({ motherId, fatherId: null }));
}

export function assignFather(
  assignments: readonly PairingAssignment[],
  motherId: MotherId,
  fatherId: FatherId | null,
): AssignFatherResult {
  const isAlreadyAssigned =
    fatherId !== null &&
    assignments.some(
      (assignment) =>
        assignment.motherId !== motherId && assignment.fatherId === fatherId,
    );

  if (isAlreadyAssigned) {
    return { ok: false, reason: "father-already-assigned" };
  }

  return {
    ok: true,
    assignments: assignments.map((assignment) =>
      assignment.motherId === motherId
        ? { ...assignment, fatherId }
        : assignment,
    ),
  };
}

export function getAssignedFatherIds(
  assignments: readonly PairingAssignment[],
  exceptMotherId?: MotherId,
): Set<FatherId> {
  return new Set(
    assignments
      .filter(({ motherId }) => motherId !== exceptMotherId)
      .map(({ fatherId }) => fatherId)
      .filter((fatherId): fatherId is FatherId => fatherId !== null),
  );
}

export function createPairingSave(
  assignments: readonly PairingAssignment[],
  savedAt = new Date(),
): PairingSave {
  return pairingSaveSchema.parse({
    version: PAIRING_SAVE_VERSION,
    savedAt: savedAt.toISOString(),
    assignments,
  });
}

export function deserializePairingSave(rawValue: string | null): PairingSave | null {
  if (rawValue === null) {
    return null;
  }

  try {
    return pairingSaveSchema.parse(JSON.parse(rawValue) as unknown);
  } catch {
    return null;
  }
}

export function isFatherId(value: string): value is FatherId {
  return FATHER_IDS.includes(value as FatherId);
}
