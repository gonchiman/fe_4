import {
  childOptionSchema,
  comparisonRecordSchema,
  fatherOptionSchema,
  motherOptionSchema,
  type ChildOption,
  type ComparisonRecord,
  type FatherOption,
  type MotherOption,
} from "@/domain/characters";

const rawMothers = [
  { id: "aideen", name: "エーディン" },
  { id: "ayra", name: "アイラ" },
  { id: "lachesis", name: "ラケシス" },
  { id: "sylvia", name: "シルヴィア" },
  { id: "ferry", name: "フュリー" },
  { id: "brigid", name: "ブリギッド" },
  { id: "tailtiu", name: "ティルテュ" },
] as const;

const rawFathers = [
  { id: "midir", name: "ミデェール" },
  { id: "azelle", name: "アゼル" },
] as const;

const rawChildren = [
  { id: "lester", name: "レスター", motherId: "aideen" },
] as const;

const rawComparisons = [
  {
    id: "aideen-midir-lester-demo",
    motherId: "aideen",
    fatherId: "midir",
    childId: "lester",
    dataStatus: "demo",
    growths: {
      hp: 90,
      strength: 45,
      magic: 10,
      skill: 50,
      speed: 55,
      luck: 40,
      defense: 35,
      resistance: 10,
    },
  },
  {
    id: "aideen-azelle-lester-demo",
    motherId: "aideen",
    fatherId: "azelle",
    childId: "lester",
    dataStatus: "demo",
    growths: {
      hp: 80,
      strength: 25,
      magic: 40,
      skill: 45,
      speed: 50,
      luck: 45,
      defense: 25,
      resistance: 25,
    },
  },
] as const;

export const MOTHERS: MotherOption[] = motherOptionSchema.array().parse(rawMothers);
export const FATHERS: FatherOption[] = fatherOptionSchema.array().parse(rawFathers);
export const CHILDREN: ChildOption[] = childOptionSchema.array().parse(rawChildren);
export const DEMO_COMPARISONS: ComparisonRecord[] = comparisonRecordSchema
  .array()
  .parse(rawComparisons);
