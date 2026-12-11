import React, { useState, useMemo } from 'react';
import { ArrowLeft, Plus, Search, X, ChevronRight, Check } from 'lucide-react';
import { Meal, Variable, Ingredient } from '../../types';
import { ResolvedMealItem, nowTimeString, combineDateTime } from '../../hooks/useLog';
import { calcIngredientNutrition, sumNutrition, MealIngredientEntry } from '../../hooks/useMeals';
import { MacroSummary } from '../meals/MacroSummary';
import { MealForm } from '../meals/MealForm';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Props {
  meals: Meal[];
  variables: Variable[];
  ingredients: Ingredient[];
  logDate: Date;
  onConfirm: (meal: Meal, items: ResolvedMealItem[], timestamp: Date) => Promise<void>;
  onCreateMeal: (
    name: string,
    entries: MealIngredientEntry[],
  ) => Promise<{ meal: Meal; variables: Variable[] }>;
  onCancel: () => void;
}

type Step =
  | { type: 'select' }
  | { type: 'create' }
  | { type: 'adjust'; meal: Meal; items: AdjustItem[] };

interface AdjustItem extends ResolvedMealItem {
  localId: string;
}

let _counter = 0;
const nextId = () => `adj-${++_counter}`;

/** Convert raw baseUnit quantity → display quantity (servings or raw). */
function toDisplay(rawQty: number, ingredient: Ingredient): number {
  const ss = ingredient.servingSize;
  return ss && ss > 0 ? rawQty / ss : rawQty;
}

/** Convert display quantity → raw baseUnit quantity. */
function toRaw(displayQty: number, ingredient: Ingredient): number {
  const ss = ingredient.servingSize;
  return ss && ss > 0 ? displayQty * ss : displayQty;
}

/** Unit label shown next to the input. */
function unitLabel(ingredient: Ingredient): string {
  const ss = ingredient.servingSize;
  return ss && ss > 0 ? 'srv' : ingredient.baseUnit;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const LogMealFlow: React.FC<Props> = ({
  meals,
  variables,
  ingredients,
  logDate,
  onConfirm,
  onCreateMeal,
  onCancel,
}) => {
  const [step, setStep] = useState<Step>({ type: 'select' });
  const [search, setSearch] = useState('');
  const [timeStr, setTimeStr] = useState(nowTimeString());
  const [isSaving, setIsSaving] = useState(false);
  const [portionPct, setPortionPct] = useState('100');

  // ── Filtered meal list ──

  const filteredMeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return meals;
    return meals.filter((m) => m.name.toLowerCase().includes(q));
  }, [meals, search]);

  // ── Resolve a meal into adjustable items ──

  const resolveMeal = (meal: Meal): AdjustItem[] =>
    meal.variables
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .flatMap((mv) => {
        const variable = variables.find((v) => v.id === mv.variableId);
        const ingredient = variable
          ? ingredients.find((i) => i.id === variable.ingredientId)
          : undefined;
        if (!variable || !ingredient) return [];
        return [
          {
            localId: nextId(),
            variable,
            ingredient,
            quantity: mv.overrideQuantity ?? variable.defaultQuantity,
            unit: variable.defaultUnit,
            enabled: mv.overrideEnabled ?? variable.defaultEnabled,
          },
        ];
      });

  const handleSelectMeal = (meal: Meal) => {
    setStep({ type: 'adjust', meal, items: resolveMeal(meal) });
    setSearch('');
  };

  /** After inline-creating a meal template, jump straight to adjusting it using
   *  the freshly-created meal/variables — no need to wait on the real-time
   *  subscriptions to catch up. */
  const handleMealCreated = (
    meal: Meal,
    newVariables: Variable[],
    entries: MealIngredientEntry[],
  ) => {
    const items: AdjustItem[] = entries.map((e, i) => ({
      localId: nextId(),
      variable: newVariables[i],
      ingredient: e.ingredient,
      quantity: e.quantity,
      unit: e.unit,
      enabled: e.enabled,
    }));
    setStep({ type: 'adjust', meal, items });
    setSearch('');
  };

  // ── Adjust-step item mutations ──

  /** displayVal is in servings (if servingSize set) or raw units. Stored as raw units. */
  const updateQty = (localId: string, displayVal: string, ingredient: Ingredient) => {
    if (step.type !== 'adjust') return;
    const dv = parseFloat(displayVal);
    if (isNaN(dv) || dv < 0) return;
    const rawQty = toRaw(dv, ingredient);
    setStep({
      ...step,
      items: step.items.map((i) =>
        i.localId === localId ? { ...i, quantity: rawQty } : i,
      ),
    });
  };

  const toggleEnabled = (localId: string) => {
    if (step.type !== 'adjust') return;
    setStep({
      ...step,
      items: step.items.map((i) =>
        i.localId === localId ? { ...i, enabled: !i.enabled } : i,
      ),
    });
  };

  const portionMultiplier = Math.max(0, parseFloat(portionPct) || 100) / 100;

  const handleConfirm = async () => {
    if (step.type !== 'adjust') return;
    setIsSaving(true);
    try {
      const scaledItems = step.items.map((i) => ({
        ...i,
        quantity: i.quantity * portionMultiplier,
      }));
      await onConfirm(step.meal, scaledItems, combineDateTime(logDate, timeStr));
    } finally {
      setIsSaving(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // RENDER: create a new meal template inline
  // ════════════════════════════════════════════════════════════════════════════

  if (step.type === 'create') {
    return (
      <MealForm
        ingredients={ingredients}
        onSave={async (name, entries) => {
          const { meal, variables: newVariables } = await onCreateMeal(name, entries);
          handleMealCreated(meal, newVariables, entries);
        }}
        onCancel={() => setStep({ type: 'select' })}
      />
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // RENDER: select a meal template
  // ════════════════════════════════════════════════════════════════════════════

  if (step.type === 'select') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Log a Meal</h2>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              autoFocus
              type="text"
              placeholder="Search meal templates…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-9 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Meal list */}
          {meals.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No meal templates yet.
            </p>
          ) : filteredMeals.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No templates match "{search}".
            </p>
          ) : (
            <div className="divide-y divide-gray-100 -mx-6 px-6 max-h-[28rem] overflow-y-auto">
              {filteredMeals.map((meal) => {
                // Quick calorie preview from stored variables
                const items = resolveMeal(meal);
                const totalCal = Math.round(
                  sumNutrition(
                    items
                      .filter((i) => i.enabled)
                      .map((i) =>
                        calcIngredientNutrition(i.ingredient, i.quantity),
                      ),
                  ).calories,
                );

                return (
                  <button
                    key={meal.id}
                    onClick={() => handleSelectMeal(meal)}
                    className="w-full flex items-center justify-between py-3 hover:bg-gray-50 transition text-left rounded-lg px-2 -mx-2"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{meal.name}</p>
                      <p className="text-xs text-gray-400">
                        {meal.variables.length} ingredient
                        {meal.variables.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <span className="text-sm text-gray-500">
                        {totalCal} cal
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Can't find it? Create inline */}
          <button
            type="button"
            onClick={() => setStep({ type: 'create' })}
            className="w-full flex items-center justify-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium mt-4 pt-4 border-t border-gray-100 transition"
          >
            <Plus className="w-4 h-4" />
            {search
              ? `Create "${search}" as a new meal template`
              : "Can't find it? Create a new meal template"}
          </button>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // RENDER: adjust quantities + confirm
  // ════════════════════════════════════════════════════════════════════════════

  const { meal, items } = step;

  const totalNutrition = sumNutrition(
    items
      .filter((i) => i.enabled)
      .map((i) => calcIngredientNutrition(i.ingredient, i.quantity * portionMultiplier)),
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => setStep({ type: 'select' })}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to meals
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{meal.name}</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            Adjust quantities or toggle items off, then confirm.
          </p>
        </div>

        {/* Portion */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Portion (%)
          </label>
          <input
            type="number"
            value={portionPct}
            onChange={(e) => setPortionPct(e.target.value)}
            step="5"
            min="1"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="flex gap-2 mt-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setPortionPct(String(pct))}
                className={`flex-1 py-1 text-xs rounded border transition font-medium ${
                  portionPct === String(pct)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Ingredient rows */}
        <div className="space-y-2">
          {items.map((item) => {
            const dispQty = toDisplay(item.quantity, item.ingredient);
            const dispUnit = unitLabel(item.ingredient);
            const rowCal = Math.round(
              calcIngredientNutrition(item.ingredient, item.quantity).calories,
            );
            return (
              <div
                key={item.localId}
                className={`flex items-center gap-2 p-3 rounded-lg border transition ${
                  item.enabled
                    ? 'border-gray-200 bg-white'
                    : 'border-gray-100 bg-gray-50 opacity-60'
                }`}
              >
                {/* Enable toggle */}
                <button
                  type="button"
                  onClick={() => toggleEnabled(item.localId)}
                  className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition ${
                    item.enabled
                      ? 'border-blue-500 bg-blue-500 text-white'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  {item.enabled && <Check className="w-3 h-3" />}
                </button>

                {/* Name + cal */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">
                    {item.ingredient.name}
                  </p>
                  <p className="text-xs text-gray-400">{rowCal} cal</p>
                </div>

                {/* Qty input */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <input
                    type="number"
                    value={dispQty}
                    onChange={(e) => updateQty(item.localId, e.target.value, item.ingredient)}
                    step={item.ingredient.servingSize ? '0.5' : '1'}
                    min="0"
                    className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent text-right"
                  />
                  <span className="text-sm text-gray-500 w-10">{dispUnit}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Total Nutrition</p>
          <MacroSummary nutrition={totalNutrition} size="md" />
        </div>

        {/* Time picker */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Time
          </label>
          <input
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={isSaving || items.length === 0}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Logging…' : 'Log Meal'}
          </button>
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
