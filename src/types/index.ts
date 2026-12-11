export interface Timestamp {
  seconds: number;
  nanoseconds: number;
}

export interface Nutrition {
  calories: number;
  protein_g: number;
  fat_g: number;
  carbohydrates_g: number;
  sugar_g: number;
  fiber_g: number;
  [key: string]: number;
}

export interface Ingredient {
  id: string;
  name: string;
  brand: string | null;
  baseUnit: 'fl oz' | 'g' | 'ml' | 'cup' | 'tsp' | 'tbsp' | 'piece';
  /** How many baseUnits = 1 serving. null / undefined = not set. */
  servingSize?: number | null;
  perUnit: Nutrition;
  labelIngredients: string | null;
  imageUrl: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  source: 'manual' | 'ai_scan' | 'usda';
}

export interface Variable {
  id: string;
  name: string;
  ingredientId: string;
  defaultQuantity: number;
  defaultUnit: string;
  defaultEnabled: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MealVariable {
  variableId: string;
  overrideQuantity: number | null;
  overrideEnabled: boolean | null;
  sortOrder: number;
}

export interface Meal {
  id: string;
  name: string;
  variables: MealVariable[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface LogItem {
  variableId: string;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  enabled: boolean;
  nutrition: Nutrition;
}

export type LogType = 'meal' | 'ingredient' | 'weight' | 'exercise' | 'habit';

export interface Log {
  id: string;
  type: LogType;
  timestamp: Timestamp;

  // meal
  mealId?: string | null;
  mealName?: string;
  items?: LogItem[];
  totalNutrition?: Nutrition;

  // ingredient
  ingredientId?: string | null;
  ingredientName?: string | null;
  quantity?: number | null;
  unit?: string | null;
  nutrition?: Nutrition | null;

  // weight
  weight_lbs?: number | null;
  weight_kg?: number | null;

  notes?: string | null;
  createdAt: Timestamp;
}

/**
 * A user-defined nutrient (beyond the built-in calories/protein/fat/carbs/
 * sugar/fiber). `key` is the slug used inside Nutrition objects; `label`
 * and `unit` are how it's displayed in ingredient forms and the tracker
 * metric picker.
 */
export interface NutrientDef {
  id: string;
  key: string;
  label: string;
  unit: string;
  createdAt: Timestamp;
}

export interface Tracker {
  id: string;
  label: string;
  metric: string;
  logType: LogType | 'all';
  aggregation: 'sum' | 'latest';
  goal: number | null;
  unit: string;
  color: string;
  sortOrder: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// API Label Scan Response
export interface LabelScanResult {
  name: string;
  brand: string | null;
  baseUnit: string;
  servingSize?: number;
  perUnit: Nutrition;
  labelIngredients: string | null;
}

// UI State
export interface SelectedVariable extends MealVariable {
  variable: Variable;
  ingredient: Ingredient;
}

export interface AppError {
  message: string;
  code?: string;
  timestamp: Date;
}
