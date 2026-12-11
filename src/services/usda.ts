import { IngredientFormData, baseUnits } from '../utils/ingredientForm';

const SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';

export class UsdaApiError extends Error {}

function getApiKey(): string {
  const key = import.meta.env.VITE_USDA_API_KEY;
  if (!key) {
    throw new UsdaApiError(
      "USDA search isn't configured. Add VITE_USDA_API_KEY to your .env file.",
    );
  }
  return key;
}

export interface UsdaFoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

export interface UsdaFood {
  fdcId: number;
  description: string;
  dataType: string;
  brandOwner?: string;
  brandName?: string;
  ingredients?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  foodNutrients: UsdaFoodNutrient[];
}

interface UsdaSearchResponse {
  foods?: UsdaFood[];
}

export async function searchUsdaFoods(
  query: string,
  signal?: AbortSignal,
): Promise<UsdaFood[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    query: trimmed,
    pageSize: '20',
    dataType: 'Branded,Foundation,SR Legacy',
    api_key: getApiKey(),
  });

  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal });

  if (!res.ok) {
    if (res.status === 403) {
      throw new UsdaApiError('USDA API key was rejected. Check VITE_USDA_API_KEY.');
    }
    if (res.status === 429) {
      throw new UsdaApiError('USDA API rate limit reached. Try again in a minute.');
    }
    throw new UsdaApiError(`USDA search failed (${res.status}).`);
  }

  const data = (await res.json()) as UsdaSearchResponse;
  return data.foods ?? [];
}

// ── Mapping a USDA hit → the ingredient form's shape ────────────────────────
// foodNutrients values from the search endpoint are always per 100g/100mL,
// regardless of dataType, so they're divided by 100 to get IngredientFormData's
// per-1-baseUnit values.

function nutrientPer100(food: UsdaFood, matcher: (name: string, unit: string) => boolean): number {
  const hit = food.foodNutrients.find((n) => matcher(n.nutrientName ?? '', n.unitName ?? ''));
  return hit?.value ?? 0;
}

// Per-100g value → per-1-baseUnit value, rounded to 2 decimal places.
function perUnit(food: UsdaFood, matcher: (name: string, unit: string) => boolean): number {
  return Math.round(nutrientPer100(food, matcher)) / 100;
}

const isEnergy = (name: string, unit: string) =>
  /energy/i.test(name) && unit.toUpperCase() === 'KCAL';
const isProtein = (name: string) => /^protein$/i.test(name);
const isFat = (name: string) => /^total lipid \(fat\)$/i.test(name);
const isCarbs = (name: string) => /^carbohydrate, by difference$/i.test(name);
// USDA phrases this differently across datasets: "Total Sugars" (Branded, SR
// Legacy) vs "Sugars, Total" (Foundation) — match both, but not "Added Sugars".
const isSugar = (name: string) => /sugar/i.test(name) && /total/i.test(name);
const isFiber = (name: string) => /^fiber, total dietary$/i.test(name);

export function mapUsdaFoodToFormData(food: UsdaFood): IngredientFormData {
  const isLiquid = (food.servingSizeUnit ?? '').toLowerCase().startsWith('ml');
  const baseUnit: (typeof baseUnits)[number] = isLiquid ? 'ml' : 'g';

  return {
    name: food.description,
    brand: food.brandOwner || food.brandName || '',
    baseUnit,
    servingSize:
      food.servingSize && food.servingSize > 0 ? Math.round(food.servingSize) : 0,
    calories: perUnit(food, isEnergy),
    protein_g: perUnit(food, (name) => isProtein(name)),
    fat_g: perUnit(food, (name) => isFat(name)),
    carbohydrates_g: perUnit(food, (name) => isCarbs(name)),
    sugar_g: perUnit(food, (name) => isSugar(name)),
    fiber_g: perUnit(food, (name) => isFiber(name)),
    labelIngredients: food.ingredients || '',
  };
}
