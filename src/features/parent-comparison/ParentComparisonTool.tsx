"use client";

import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

import { Panel } from "@/components/ui/Panel";
import {
  readComparisonState,
  writeComparisonState,
  type ComparisonState,
} from "@/domain/comparison-state";
import {
  type FatherId,
  type MotherId,
} from "@/domain/characters";
import { CHILDREN, DEMO_COMPARISONS, FATHERS, MOTHERS } from "@/data/demo-game-data";
import { ComparisonResults } from "@/features/parent-comparison/ComparisonResults";
import styles from "@/features/parent-comparison/ParentComparisonTool.module.css";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ParentComparisonTool() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const state = useMemo(() => readComparisonState(searchParams), [searchParams]);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const children = CHILDREN.filter(({ motherId }) => motherId === state.motherId);
  const selectedChild = children[0] ?? null;
  const records = selectedChild
    ? DEMO_COMPARISONS.filter(
        ({ motherId, childId, fatherId }) =>
          motherId === state.motherId &&
          childId === selectedChild.id &&
          state.fatherIds.includes(fatherId),
      )
    : [];

  useEffect(() => {
    if (!mobileDetailOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const animationFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(animationFrame);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileDetailOpen]);

  function replaceState(nextState: ComparisonState) {
    const query = writeComparisonState(nextState);
    router.replace(`${pathname}?${query}` as Route, { scroll: false });
  }

  function handleMotherChange(event: ChangeEvent<HTMLSelectElement>) {
    replaceState({
      ...state,
      motherId: event.target.value as MotherId,
    });
  }

  function toggleFather(fatherId: FatherId) {
    const fatherIds = state.fatherIds.includes(fatherId)
      ? state.fatherIds.filter((id) => id !== fatherId)
      : [...state.fatherIds, fatherId];
    replaceState({ ...state, fatherIds });
  }

  function closeMobileDetail() {
    setMobileDetailOpen(false);
    window.requestAnimationFrame(() => openButtonRef.current?.focus());
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMobileDetail();
      return;
    }

    if (event.key !== "Tab" || !resultRef.current) return;

    const focusable = Array.from(
      resultRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className={styles.layout}>
      <Panel className={styles.controls} title="比較条件">
        <div className={styles.controlSection}>
          <label className={styles.field}>
            <span className={styles.label}>母親</span>
            <select
              className={styles.select}
              value={state.motherId}
              onChange={handleMotherChange}
            >
              {MOTHERS.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>子供</span>
            <select
              className={styles.select}
              value={selectedChild?.id ?? ""}
              disabled={children.length <= 1}
              onChange={() => undefined}
            >
              {children.length === 0 ? (
                <option value="">データ未登録</option>
              ) : (
                children.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <div className={styles.controlSection}>
          <span className={styles.groupLabel} id="father-options-label">
            父親候補（複数選択）
          </span>
          <ul className={styles.choiceList} aria-labelledby="father-options-label">
            {FATHERS.map(({ id, name }) => {
              const isSelected = state.fatherIds.includes(id);
              return (
                <li key={id}>
                  <button
                    className={styles.choice}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleFather(id)}
                  >
                    {name}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={styles.selectionCount}>
            {state.fatherIds.length} / {FATHERS.length} 選択
          </p>

          <button
            ref={openButtonRef}
            className={styles.mobileOpenButton}
            type="button"
            aria-controls="comparison-results"
            disabled={!selectedChild}
            onClick={() => setMobileDetailOpen(true)}
          >
            比較結果を見る
          </button>
        </div>
      </Panel>

      <div
        ref={resultRef}
        id="comparison-results"
        className={`${styles.results} ${mobileDetailOpen ? styles.resultsMobileOpen : ""}`}
        role={mobileDetailOpen ? "dialog" : "region"}
        aria-modal={mobileDetailOpen || undefined}
        aria-label="比較結果"
        onKeyDown={handleDialogKeyDown}
      >
        <div className={styles.mobileBackBar}>
          <button
            ref={closeButtonRef}
            className={styles.mobileBackButton}
            type="button"
            onClick={closeMobileDetail}
          >
            戻る
          </button>
          <span className={styles.mobileBackTitle}>比較結果</span>
        </div>
        <div className={styles.resultInner}>
          <ComparisonResults
            records={records}
            childName={selectedChild?.name ?? null}
            hasChildrenForMother={children.length > 0}
          />
        </div>
      </div>
    </div>
  );
}
