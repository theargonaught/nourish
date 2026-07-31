import React, { useState } from 'react';
import { useIngredients } from '../hooks/useIngredients';
import { useNutrientDefs } from '../hooks/useNutrientDefs';
import { Ingredient } from '../types';
import { customEntries } from '../utils/nutrients';
import { ArrowLeft, X } from 'lucide-react';
import { CustomNutrientsEditor, CustomNutrientRow } from './CustomNutrientsEditor';

interface EditIngredientFormProps {
  ingredient: Ingredient;
  onClose: () => void;
}

const baseUnits = ['g', 'ml', 'fl oz', 'cup', 'tsp', 'tbsp', 'piece'] as const;

// ── Reusable number field with inline × clear button ───────────────────────

interface NumFieldProps {
  label: string;
  name: string;
  value: number;
  onChange: (name: string, val: number) => void;
  required?: boolean;
}

const NumField: React.FC<NumFieldProps> = ({ label, name, value, onChange, required }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      <input
        type="number"
        name={name}
        value={value === 0 ? '' : value}
        onChange={(e) => onChange(name, parseFloat(e.target.value) || 0)}
        placeholder="0"
        step="0.1"
        min="0"
        required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
      />
      {value > 0 && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => onChange(name, 0)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  </div>
);

// ── Main component ─────────────────────────────────────────────────────────

export const EditIngredientForm: React.FC<EditIngredientFormProps> = ({ ingredient, onClose }) => {
  const { updateIngredient } = useIngredients();
  const { nutrientDefs, isLoading: defsLoading } = useNutrientDefs();
  const [isLoading, setIsLoading] = useState(false);
  const [nutritionMode, setNutritionMode] = useState<'per-unit' | 'per-serving'>('per-unit');
  const [formData, setFormData] = useState({
    name: ingredient.name,
    brand: ingredient.brand || '',
    baseUnit: ingredient.baseUnit,
    servingSize: ingredient.servingSize ?? 0,
    calories: ingredient.perUnit.calories,
    protein_g: ingredient.perUnit.protein_g,
    fat_g: ingredient.perUnit.fat_g,
    carbohydrates_g: ingredient.perUnit.carbohydrates_g,
    sugar_g: ingredient.perUnit.sugar_g,
    fiber_g: ingredient.perUnit.fiber_g,
    labelIngredients: ingredient.labelIngredients || '',
  });
  const [customNutrients, setCustomNutrients] = useState<CustomNutrientRow[]>([]);

  // Seed custom nutrient rows from this ingredient's perUnit the first time
  // nutrient definitions finish loading (so we can resolve label/unit for
  // each key). Adjusting state during render — rather than in an effect —
  // per React's guidance for "state that depends on a prop/data becoming
  // available"; this avoids an extra effect-triggered render pass.
  const [seededForLoading, setSeededForLoading] = useState(defsLoading);
  if (defsLoading !== seededForLoading) {
    setSeededForLoading(defsLoading);
    if (!defsLoading) {
      const initialRows: CustomNutrientRow[] = customEntries(ingredient.perUnit).map(
        ([key, value]) => {
          const def = nutrientDefs.find((d) => d.key === key);
          return { key, label: def?.label ?? key, unit: def?.unit ?? '', value };
        },
      );
      if (initialRows.length > 0) setCustomNutrients(initialRows);
    }
  }

  const handleText = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNum = (name: string, val: number) => {
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleNutritionModeChange = (newMode: 'per-unit' | 'per-serving') => {
    if (newMode === nutritionMode) return;
    const ss = formData.servingSize;
    if (!ss || ss <= 0) return;
    const factor = newMode === 'per-serving' ? ss : 1 / ss;
    const round4 = (n: number) => Math.round(n * 10000) / 10000;
    setFormData((prev) => ({
      ...prev,
      calories: round4(prev.calories * factor),
      protein_g: round4(prev.protein_g * factor),
      fat_g: round4(prev.fat_g * factor),
      carbohydrates_g: round4(prev.carbohydrates_g * factor),
      sugar_g: round4(prev.sugar_g * factor),
      fiber_g: round4(prev.fiber_g * factor),
    }));
    setCustomNutrients((prev) => prev.map((r) => ({ ...r, value: round4(r.value * factor) })));
    setNutritionMode(newMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter an ingredient name');
      return;
    }
    setIsLoading(true);
    const divisor =
      nutritionMode === 'per-serving' && formData.servingSize > 0 ? formData.servingSize : 1;
    try {
      await updateIngredient(ingredient.id, {
        name: formData.name.trim(),
        brand: formData.brand.trim() || null,
        baseUnit: formData.baseUnit as typeof baseUnits[number],
        servingSize: formData.servingSize > 0 ? formData.servingSize : null,
        perUnit: {
          calories: formData.calories / divisor,
          protein_g: formData.protein_g / divisor,
          fat_g: formData.fat_g / divisor,
          carbohydrates_g: formData.carbohydrates_g / divisor,
          sugar_g: formData.sugar_g / divisor,
          fiber_g: formData.fiber_g / divisor,
          ...Object.fromEntries(
            customNutrients.map((r) => [r.key, r.value / divisor]),
          ),
        },
        labelIngredients: formData.labelIngredients.trim() || null,
      });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Library
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Edit Ingredient</h2>
        <p className="text-sm text-gray-500 mb-6">Modify the nutrition information below</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ingredient Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleText}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand (Optional)
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleText}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Base Unit + Serving Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Base Unit *
              </label>
              <select
                name="baseUnit"
                value={formData.baseUnit}
                onChange={handleText}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {baseUnits.map((unit) => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Nutrition values are per 1&nbsp;{formData.baseUnit}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serving Size (Optional)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={formData.servingSize === 0 ? '' : formData.servingSize}
                  onChange={(e) => handleNum('servingSize', parseFloat(e.target.value) || 0)}
                  placeholder="e.g., 240"
                  step="0.1"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-14"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">
                  {formData.baseUnit}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.servingSize > 0
                  ? `1 serving = ${formData.servingSize} ${formData.baseUnit}`
                  : 'Enables "servings" entry in meals & log'}
              </p>
            </div>
          </div>

          {/* Nutrition Facts */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                {nutritionMode === 'per-serving' && formData.servingSize > 0
                  ? `Nutrition per serving (${formData.servingSize} ${formData.baseUnit})`
                  : `Nutrition per 1 ${formData.baseUnit}`}
              </h3>
              {formData.servingSize > 0 && (
                <div className="flex rounded-lg border border-gray-300 overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => handleNutritionModeChange('per-unit')}
                    className={`px-2.5 py-1 font-medium transition ${
                      nutritionMode === 'per-unit'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    per {formData.baseUnit}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNutritionModeChange('per-serving')}
                    className={`px-2.5 py-1 font-medium transition ${
                      nutritionMode === 'per-serving'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    per serving
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <NumField label="Calories *"   name="calories"        value={formData.calories}        onChange={handleNum} required />
              <NumField label="Protein (g)"  name="protein_g"       value={formData.protein_g}       onChange={handleNum} />
              <NumField label="Fat (g)"      name="fat_g"           value={formData.fat_g}           onChange={handleNum} />
              <NumField label="Carbs (g)"    name="carbohydrates_g" value={formData.carbohydrates_g} onChange={handleNum} />
              <NumField label="Sugar (g)"    name="sugar_g"         value={formData.sugar_g}         onChange={handleNum} />
              <NumField label="Fiber (g)"    name="fiber_g"         value={formData.fiber_g}         onChange={handleNum} />
            </div>
          </div>

          {/* Custom Nutrients */}
          <CustomNutrientsEditor rows={customNutrients} onChange={setCustomNutrients} />

          {/* Label Ingredients */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label Ingredients (Optional)
            </label>
            <textarea
              name="labelIngredients"
              value={formData.labelIngredients}
              onChange={handleText}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving…' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
