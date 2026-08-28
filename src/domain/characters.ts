import { z } from "zod";

export const MOTHER_IDS = [
  "aideen",
  "ayra",
  "lachesis",
  "sylvia",
  "ferry",
  "brigid",
  "tailtiu",
] as const;

export const FATHER_IDS = ["midir", "azelle"] as const;

export const CHILD_IDS = ["lester"] as const;

export const GROWTH_STAT_KEYS = [
  "hp",
  "strength",
  "magic",
  "skill",
  "speed",
  "luck",
  "defense",
  "resistance",
] as const;

export type MotherId = (typeof MOTHER_IDS)[number];
export type FatherId = (typeof FATHER_IDS)[number];
export type ChildId = (typeof CHILD_IDS)[number];
export type GrowthStatKey = (typeof GROWTH_STAT_KEYS)[number];

export const motherIdSchema = z.enum(MOTHER_IDS);
export const fatherIdSchema = z.enum(FATHER_IDS);
export const childIdSchema = z.enum(CHILD_IDS);

export const growthProfileSchema = z.object({
  hp: z.number().int().min(0).max(200),
  strength: z.number().int().min(0).max(200),
  magic: z.number().int().min(0).max(200),
  skill: z.number().int().min(0).max(200),
  speed: z.number().int().min(0).max(200),
  luck: z.number().int().min(0).max(200),
  defense: z.number().int().min(0).max(200),
  resistance: z.number().int().min(0).max(200),
});

export type GrowthProfile = z.infer<typeof growthProfileSchema>;

export const motherOptionSchema = z.object({
  id: motherIdSchema,
  name: z.string().min(1),
});

export const fatherOptionSchema = z.object({
  id: fatherIdSchema,
  name: z.string().min(1),
});

export type MotherOption = z.infer<typeof motherOptionSchema>;
export type FatherOption = z.infer<typeof fatherOptionSchema>;

export const childOptionSchema = z.object({
  id: childIdSchema,
  name: z.string().min(1),
  motherId: motherIdSchema,
});

export type ChildOption = z.infer<typeof childOptionSchema>;

export const comparisonRecordSchema = z.object({
  id: z.string().min(1),
  motherId: motherIdSchema,
  fatherId: fatherIdSchema,
  childId: childIdSchema,
  dataStatus: z.literal("demo"),
  growths: growthProfileSchema,
});

export type ComparisonRecord = z.infer<typeof comparisonRecordSchema>;

export const GROWTH_STAT_LABELS: Readonly<Record<GrowthStatKey, string>> = {
  hp: "HP",
  strength: "力",
  magic: "魔力",
  skill: "技",
  speed: "速さ",
  luck: "幸運",
  defense: "守備",
  resistance: "魔防",
};
