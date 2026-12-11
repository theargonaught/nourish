import React, { useState, useMemo } from 'react';
import { ArrowLeft, Plus, Search, X, ChevronRight } from 'lucide-react';
import { Ingredient } from '../../types';
import { nowTimeString, combineDateTime } from '../../hooks/useLog';
import { calcIngredientNutrition } from '../../hooks/useMeals';
import { MacroSummary } from '../meals/MacroSummary';
import { AddIngredientModal } from '../AddIngredientModal';

interface Props {
  ingredients: Ingredient[];
  logDate: Date;
  onConfirm: (ingredient: Ingredient, quantity: number, timestamp: Date) => Promise<void>;
  onCancel: () => void;
}

type Step =
  | { type: 'search' }
  | { type: 'quantity'; ingredient: Ingredient; qty: string };

export const LogIngredientFlow: React.FC<Props> = ({
  ingredients,
  logDate,
  onConfirm,
  onCancel,
}) => {
  const [step, setStep] = useState<Step>({ type: 'search' });
  const [search, setSearch] = useState('');
  const [timeStr, setTimeStr] = useState(nowTimeString());
  const [isSaving, setIsSaving] = useState(false);
  const [showAddIngredientModal, setShowAddIngredientModal] = useState(false);

  const handleIngredientCreated = (ingredient: Ingredient) => {
    setShowAddIngredientModal(false);
    setStep({ type: 'quantity', ingredient, qty: '100' });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ingredients;
    return ingredients.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        (i.brand && i.brand.toLowerCase().includes(q)),
    );
  }, [ingredients, search]);

  const handleConfirm = async () => {
    if (step.type !== 'quantity') return;
    const displayQty = parseFloat(step.qty);
    if (isNaN(displayQty) || displayQty <= 0) return;
    const { servingSize } = step.ingredient;
    // qty is in % of serving when servingSize set, or raw units otherwise
    const rawQty = (servingSize && servingSize > 0) ? (displayQty / 100) * servingSize : displayQty;
    setIsSaving(true);
    try {
      await onConfirm(step.ingredient, rawQty, combineDateTime(logDate, timeStr));
    } finally {
      setIsSaving(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // Search step
  // ════════════════════════════════════════════════════════════════════════════

  if (step.type === 'search') {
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
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Log an Ingredient
          </h2>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              autoFocus
              type="text"
              placeholder="Search by name or brand…"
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

          {ingredients.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No ingredients in your library yet. Add some in the Library tab.
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No ingredients match "{search}".
            </p>
          ) : (
            <div className="divide-y divide-gray-100 -mx-6 px-6 max-h-[28rem] overflow-y-auto">
              {filtered.map((ingredient) => (
                <button
                  key={ingredient.id}
                  onClick={() => {
                    setStep({ type: 'quantity', ingredient, qty: '100' });
                  }}
                  className="w-full flex items-center justify-between py-3 hover:bg-gray-50 transition text-left rounded-lg px-2 -mx-2"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {ingredient.name}
                    </p>
                    {ingredient.brand && (
                      <p className="text-xs text-gray-400">{ingredient.brand}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                    <span className="text-xs text-gray-500">
                      {ingredient.perUnit.calories} cal/{ingredient.baseUnit}
                      {ingredient.servingSize
                        ? ` · ${ingredient.servingSize} ${ingredient.baseUnit}/srv`
                        : ''}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Can't find it? Create inline */}
          <button
            type="button"
            onClick={() => setShowAddIngredientModal(true)}
            className="w-full flex items-center justify-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium mt-4 pt-4 border-t border-gray-100 transition"
          >
            <Plus className="w-4 h-4" />
            {search
              ? `Add "${search}" as a new ingredient`
              : "Can't find it? Add a new ingredient"}
          </button>
        </div>

        {showAddIngredientModal && (
          <AddIngredientModal
            initialName={search}
            onCreated={handleIngredientCreated}
            onClose={() => setShowAddIngredientModal(false)}
          />
        )}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // Quantity + time step
  // ════════════════════════════════════════════════════════════════════════════

  const { ingredient, qty } = step;
  const { servingSize } = ingredient;
  const isServingMode = !!(servingSize && servingSize > 0);
  const displayQty = parseFloat(qty) || 0;
  // qty is portion% when servingSize set, raw units otherwise
  const rawQty = isServingMode ? (displayQty / 100) * servingSize! : displayQty;
  const previewNutrition = calcIngredientNutrition(ingredient, rawQty);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => setStep({ type: 'search' })}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to search
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{ingredient.name}</h2>
          {ingredient.brand && (
            <p className="text-sm text-gray-400 mt-0.5">{ingredient.brand}</p>
          )}
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {isServingMode ? 'Portion (% of serving)' : `Quantity (${ingredient.baseUnit})`}
          </label>
          <input
            autoFocus
            type="number"
            value={qty}
            onChange={(e) => setStep({ ...step, qty: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
            step={isServingMode ? '5' : '1'}
            min="0"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {isServingMode ? (
            <>
              <p className="text-xs text-gray-400 mt-1">
                100% = {servingSize} {ingredient.baseUnit} (1 serving)
                {displayQty > 0 && displayQty !== 100 && ` · ${displayQty}% = ${Math.round(rawQty)} ${ingredient.baseUnit}`}
              </p>
              <div className="flex gap-2 mt-2">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setStep({ ...step, qty: String(pct) })}
                    className={`flex-1 py-1 text-xs rounded border transition font-medium ${
                      displayQty === pct
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>

        {/* Nutrition preview */}
        {rawQty > 0 && (
          <div>
            <p className="text-sm text-gray-500 mb-2">Nutrition preview</p>
            <MacroSummary nutrition={previewNutrition} />
          </div>
        )}

        {/* Time */}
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
            disabled={isSaving || !qty || parseFloat(qty) <= 0}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Logging…' : 'Log Ingredient'}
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
