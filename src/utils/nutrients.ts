import { Nutrition } from '../types';

/** The fixed, always-present keys on every Nutrition object. */
export const BASE_NUTRIENT_KEYS: (keyof Nutrition)[] = [
  'calories',
  'protein_g',
  'fat_g',
  'carbohydrates_g',
  'sugar_g',
  'fiber_g',
];

/** Zero-value base Nutrition object, used as the starting point for sums. */
export function zeroNutrition(): Nutrition {
  return {
    calories: 0,
    protein_g: 0,
    fat_g: 0,
    carbohydrates_g: 0,
    sugar_g: 0,
    fiber_g: 0,
  };
}

/** Turn a display name like "Vitamin D" into a stable key like "vitamin_d". */
export function slugifyNutrientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** All non-base (custom) keys present on a Nutrition object, with their values. */
export function customEntries(nutrition: Nutrition): [string, number][] {
  return Object.entries(nutrition).filter(
    ([key]) => !BASE_NUTRIENT_KEYS.includes(key as keyof Nutrition),
  );
}
