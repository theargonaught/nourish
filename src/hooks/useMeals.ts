import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  query,
  onSnapshot,
  writeBatch,
  Timestamp as FsTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Meal, Variable, MealVariable, Ingredient, Nutrition } from '../types';
import toast from 'react-hot-toast';

// ─── Public types ──────────────────────────────────────────────────────────────

/** One ingredient row as the user edits it in the form */
export interface MealIngredientEntry {
  /** Stable client-side key for React lists */
  localId: string;
  ingredient: Ingredient;
  /** Multiplier against ingredient.perUnit (i.e. number of baseUnits) */
  quantity: number;
  /** Display label – always ingredient.baseUnit for now */
  unit: string;
  /** Whether this row counts toward the total */
  enabled: boolean;
}

// ─── Pure helpers (exported so components can use them without re-importing) ──

export function calcIngredientNutrition(
  ingredient: Ingredient,
  quantity: number,
): Nutrition {
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    calories: round2(ingredient.perUnit.calories * quantity),
    protein_g: round2(ingredient.perUnit.protein_g * quantity),
    fat_g: round2(ingredient.perUnit.fat_g * quantity),
    carbohydrates_g: round2(ingredient.perUnit.carbohydrates_g * quantity),
    sugar_g: round2(ingredient.perUnit.sugar_g * quantity),
    fiber_g: round2(ingredient.perUnit.fiber_g * quantity),
  };
}

export function sumNutrition(items: Nutrition[]): Nutrition {
  const zero: Nutrition = {
    calories: 0,
    protein_g: 0,
    fat_g: 0,
    carbohydrates_g: 0,
    sugar_g: 0,
    fiber_g: 0,
  };
  return items.reduce(
    (acc, n) => ({
      calories: acc.calories + n.calories,
      protein_g: acc.protein_g + n.protein_g,
      fat_g: acc.fat_g + n.fat_g,
      carbohydrates_g: acc.carbohydrates_g + n.carbohydrates_g,
      sugar_g: acc.sugar_g + n.sugar_g,
      fiber_g: acc.fiber_g + n.fiber_g,
    }),
    zero,
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useMeals = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [variables, setVariables] = useState<Variable[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time subscriptions to both collections
  useEffect(() => {
    let mealsReady = false;
    let varsReady = false;
    const done = () => {
      if (mealsReady && varsReady) setIsLoading(false);
    };

    const unsubMeals = onSnapshot(query(collection(db, 'meals')), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Meal[];
      list.sort((a, b) => a.name.localeCompare(b.name));
      setMeals(list);
      mealsReady = true;
      done();
    });

    const unsubVars = onSnapshot(query(collection(db, 'variables')), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Variable[];
      setVariables(list);
      varsReady = true;
      done();
    });

    return () => {
      unsubMeals();
      unsubVars();
    };
  }, []);

  /**
   * Create a new meal template.
   * Atomically writes all Variable docs and the Meal doc in one batch.
   */
  const createMeal = useCallback(
    async (name: string, entries: MealIngredientEntry[]): Promise<string> => {
      const batch = writeBatch(db);
      const now = FsTimestamp.now();

      const mealVariables: MealVariable[] = entries.map((e, i) => {
        const varRef = doc(collection(db, 'variables'));
        batch.set(varRef, {
          name: e.ingredient.name,
          ingredientId: e.ingredient.id,
          defaultQuantity: e.quantity,
          defaultUnit: e.unit,
          defaultEnabled: e.enabled,
          createdAt: now,
          updatedAt: now,
        });
        return {
          variableId: varRef.id,
          overrideQuantity: null,
          overrideEnabled: null,
          sortOrder: i,
        };
      });

      const mealRef = doc(collection(db, 'meals'));
      batch.set(mealRef, {
        name: name.trim(),
        variables: mealVariables,
        createdAt: now,
        updatedAt: now,
      });

      await batch.commit();
      toast.success(`"${name.trim()}" created!`);
      return mealRef.id;
    },
    [],
  );

  /**
   * Update an existing meal template.
   * Deletes all old Variable docs and replaces them, then updates the Meal.
   */
  const updateMeal = useCallback(
    async (
      meal: Meal,
      name: string,
      entries: MealIngredientEntry[],
    ): Promise<void> => {
      const batch = writeBatch(db);
      const now = FsTimestamp.now();

      // Remove old variables
      for (const mv of meal.variables) {
        batch.delete(doc(db, 'variables', mv.variableId));
      }

      // Write new variables
      const mealVariables: MealVariable[] = entries.map((e, i) => {
        const varRef = doc(collection(db, 'variables'));
        batch.set(varRef, {
          name: e.ingredient.name,
          ingredientId: e.ingredient.id,
          defaultQuantity: e.quantity,
          defaultUnit: e.unit,
          defaultEnabled: e.enabled,
          createdAt: now,
          updatedAt: now,
        });
        return {
          variableId: varRef.id,
          overrideQuantity: null,
          overrideEnabled: null,
          sortOrder: i,
        };
      });

      batch.update(doc(db, 'meals', meal.id), {
        name: name.trim(),
        variables: mealVariables,
        updatedAt: now,
      });

      await batch.commit();
      toast.success(`"${name.trim()}" updated!`);
    },
    [],
  );

  /**
   * Delete a meal template and all its Variable docs.
   */
  const deleteMeal = useCallback(async (meal: Meal): Promise<void> => {
    const batch = writeBatch(db);
    for (const mv of meal.variables) {
      batch.delete(doc(db, 'variables', mv.variableId));
    }
    batch.delete(doc(db, 'meals', meal.id));
    await batch.commit();
    toast.success(`"${meal.name}" deleted`);
  }, []);

  return { meals, variables, isLoading, createMeal, updateMeal, deleteMeal };
};
