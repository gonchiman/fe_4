import {
  createPairingSave,
  deserializePairingSave,
  type PairingAssignment,
  type PairingSave,
} from "@/domain/pairings";

export const PAIRING_STORAGE_KEY = "fe4-pairing-lab:pairing-plan:v1";

type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function loadPairingSave(storage: StoragePort): PairingSave | null {
  return deserializePairingSave(storage.getItem(PAIRING_STORAGE_KEY));
}

export function storePairingSave(
  storage: StoragePort,
  assignments: readonly PairingAssignment[],
  savedAt = new Date(),
): PairingSave {
  const value = createPairingSave(assignments, savedAt);
  storage.setItem(PAIRING_STORAGE_KEY, JSON.stringify(value));
  return value;
}

export function removePairingSave(storage: StoragePort): void {
  storage.removeItem(PAIRING_STORAGE_KEY);
}
