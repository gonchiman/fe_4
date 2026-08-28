import {
  FATHER_IDS,
  fatherIdSchema,
  motherIdSchema,
  type FatherId,
  type MotherId,
} from "@/domain/characters";

export interface ComparisonState {
  motherId: MotherId;
  fatherIds: FatherId[];
}

export const DEFAULT_COMPARISON_STATE: ComparisonState = {
  motherId: "aideen",
  fatherIds: [...FATHER_IDS],
};

type SearchParamsReader = Pick<URLSearchParams, "get">;

export function readComparisonState(
  searchParams: SearchParamsReader,
): ComparisonState {
  const parsedMother = motherIdSchema.safeParse(searchParams.get("mother"));
  const rawFatherIds = searchParams.get("fathers")?.split(",") ?? [];
  const fatherIds = Array.from(
    new Set(
      rawFatherIds.flatMap((value) => {
        const parsed = fatherIdSchema.safeParse(value);
        return parsed.success ? [parsed.data] : [];
      }),
    ),
  );

  return {
    motherId: parsedMother.success
      ? parsedMother.data
      : DEFAULT_COMPARISON_STATE.motherId,
    fatherIds:
      searchParams.get("fathers") === null
        ? [...DEFAULT_COMPARISON_STATE.fatherIds]
        : fatherIds,
  };
}

export function writeComparisonState(state: ComparisonState): string {
  const searchParams = new URLSearchParams();
  searchParams.set("mother", state.motherId);
  searchParams.set("fathers", state.fatherIds.join(","));
  return searchParams.toString();
}
