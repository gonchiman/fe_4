"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
} from "react";

import { Panel } from "@/components/ui/Panel";
import { FATHERS, MOTHERS } from "@/data/demo-game-data";
import {
  assignFather,
  createEmptyAssignments,
  deserializePairingSave,
  getAssignedFatherIds,
  isFatherId,
  type PairingAssignment,
} from "@/domain/pairings";
import type { MotherId } from "@/domain/characters";
import {
  PAIRING_STORAGE_KEY,
  removePairingSave,
  storePairingSave,
} from "@/lib/pairing-storage";
import styles from "@/features/pairing-planner/PairingPlannerTool.module.css";

const PAIRING_STORAGE_EVENT = "fe4-pairing-lab:pairing-storage";
const EMPTY_ASSIGNMENTS = createEmptyAssignments();

function subscribeToStoredPairing(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PAIRING_STORAGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PAIRING_STORAGE_EVENT, onStoreChange);
  };
}

function getStoredPairingSnapshot(): string | null {
  try {
    return window.localStorage.getItem(PAIRING_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerPairingSnapshot(): null {
  return null;
}

function notifyStoredPairingChanged(): void {
  window.dispatchEvent(new Event(PAIRING_STORAGE_EVENT));
}

function assignmentsEqual(
  left: readonly PairingAssignment[],
  right: readonly PairingAssignment[],
): boolean {
  return left.every(
    (assignment, index) =>
      assignment.motherId === right[index]?.motherId &&
      assignment.fatherId === right[index]?.fatherId,
  );
}

export function PairingPlannerTool() {
  const rawStoredValue = useSyncExternalStore(
    subscribeToStoredPairing,
    getStoredPairingSnapshot,
    getServerPairingSnapshot,
  );
  const storedSave = useMemo(
    () => deserializePairingSave(rawStoredValue),
    [rawStoredValue],
  );
  const [draft, setDraft] = useState<PairingAssignment[] | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const storedAssignments = storedSave?.assignments ?? EMPTY_ASSIGNMENTS;
  const assignments = draft ?? storedAssignments;
  const selectedCount = assignments.filter(({ fatherId }) => fatherId !== null).length;
  const isDirty =
    draft !== null && !assignmentsEqual(assignments, storedAssignments);
  const hasAnyState = selectedCount > 0 || rawStoredValue !== null;
  const hasInvalidStoredValue = rawStoredValue !== null && storedSave === null;

  function handleFatherChange(
    motherId: MotherId,
    event: ChangeEvent<HTMLSelectElement>,
  ) {
    const value = event.target.value;
    const fatherId = value === "" ? null : isFatherId(value) ? value : null;
    const result = assignFather(assignments, motherId, fatherId);

    if (!result.ok) {
      setActionMessage({
        tone: "error",
        text: "その父親は別の母親へ割り当て済みです。",
      });
      return;
    }

    setDraft(result.assignments);
    setActionMessage(null);
  }

  function savePlan() {
    try {
      storePairingSave(window.localStorage, assignments);
      notifyStoredPairingChanged();
      setActionMessage({ tone: "success", text: "この端末へ保存しました。" });
    } catch {
      setActionMessage({
        tone: "error",
        text: "保存できませんでした。ブラウザの保存設定を確認してください。",
      });
    }
  }

  function resetPlan() {
    if (
      !window.confirm(
        "現在の編成と、この端末に保存した編成を初期化しますか？",
      )
    ) {
      return;
    }

    try {
      setDraft(createEmptyAssignments());
      removePairingSave(window.localStorage);
      notifyStoredPairingChanged();
      setActionMessage({ tone: "success", text: "編成を初期化しました。" });
    } catch {
      setActionMessage({
        tone: "error",
        text: "保存データを初期化できませんでした。",
      });
    }
  }

  const storedStatus = hasInvalidStoredValue
    ? "保存データの形式が不正です。初期化して作り直してください。"
    : storedSave
      ? `保存済み: ${new Date(storedSave.savedAt).toLocaleString("ja-JP")}`
      : "保存データなし";

  return (
    <Panel title="編成">
      <div className={styles.summary}>
        <span>
          割り当て済み: <strong className={styles.summaryCount}>{selectedCount}</strong> /{" "}
          {MOTHERS.length}
        </span>
        <span>父親候補は構成確認用の2人のみ</span>
      </div>

      <ul className={styles.rows}>
        {MOTHERS.map(({ id: motherId, name }) => {
          const assignment = assignments.find(
            (item) => item.motherId === motherId,
          );
          const assignedElsewhere = getAssignedFatherIds(assignments, motherId);

          return (
            <li className={styles.row} key={motherId}>
              <span className={styles.motherName}>{name}</span>
              <label className={styles.selectLabel}>
                <span className={styles.selectLabelText}>父親</span>
                <select
                  className={styles.select}
                  aria-label={`${name}の父親`}
                  value={assignment?.fatherId ?? ""}
                  onChange={(event) => handleFatherChange(motherId, event)}
                >
                  <option value="">未設定</option>
                  {FATHERS.map(({ id, name: fatherName }) => (
                    <option
                      key={id}
                      value={id}
                      disabled={assignedElsewhere.has(id)}
                    >
                      {fatherName}
                      {assignedElsewhere.has(id) ? "（割当済み）" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          );
        })}
      </ul>

      <div className={styles.actions}>
        <p
          className={`${styles.status} ${
            actionMessage?.tone === "success"
              ? styles.statusSuccess
              : actionMessage?.tone === "error" || hasInvalidStoredValue
                ? styles.statusError
                : ""
          }`}
          role="status"
        >
          {actionMessage?.text ?? storedStatus}
        </p>

        <div className={styles.actionButtons}>
          <button
            className={styles.button}
            type="button"
            disabled={!hasAnyState}
            onClick={resetPlan}
          >
            編成を初期化
          </button>
          <button
            className={`${styles.button} ${styles.primaryButton}`}
            type="button"
            disabled={!isDirty}
            onClick={savePlan}
          >
            この端末へ保存
          </button>
        </div>
      </div>
    </Panel>
  );
}
