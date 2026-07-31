import React from 'react';
import { Nutrition } from '../../types';
import { customEntries } from '../../utils/nutrients';
import { useNutrientDefs } from '../../hooks/useNutrientDefs';

interface Props {
  nutrition: Nutrition;
  /** 'sm' = compact card chip, 'md' = default, 'lg' = prominent form total */
  size?: 'sm' | 'md' | 'lg';
}

const fmt = (n: number) => Math.round(n).toLocaleString();

export const MacroSummary: React.FC<Props> = ({ nutrition, size = 'md' }) => {
  const isLg = size === 'lg';
  const isSm = size === 'sm';
  const { nutrientDefs } = useNutrientDefs();

  const customValues = customEntries(nutrition).filter(([, value]) => value > 0);

  return (
    <div className={`bg-blue-50 rounded-lg ${isLg ? 'p-4' : 'p-3'}`}>
      {/* Calorie headline */}
      <div className="flex items-baseline gap-1 mb-2">
        <span
          className={`font-bold text-blue-900 ${isLg ? 'text-2xl' : isSm ? 'text-base' : 'text-lg'}`}
        >
          {fmt(nutrition.calories)}
        </span>
        <span className={`text-blue-600 ${isSm ? 'text-xs' : 'text-sm'}`}>cal</span>
      </div>

      {/* Macro row */}
      <div className={`grid grid-cols-3 gap-1 ${isSm ? 'text-xs' : 'text-sm'}`}>
        <MacroCell label="Protein" value={nutrition.protein_g} color="text-blue-700" />
        <MacroCell label="Carbs" value={nutrition.carbohydrates_g} color="text-orange-600" />
        <MacroCell label="Fat" value={nutrition.fat_g} color="text-green-700" />
      </div>

      {/* Secondary row */}
      {(nutrition.fiber_g > 0 || nutrition.sugar_g > 0) && (
        <div className="flex gap-4 mt-2 pt-2 border-t border-blue-100 text-xs text-blue-500">
          {nutrition.fiber_g > 0 && (
            <span>Fiber {fmt(nutrition.fiber_g)}g</span>
          )}
          {nutrition.sugar_g > 0 && (
            <span>Sugar {fmt(nutrition.sugar_g)}g</span>
          )}
        </div>
      )}

      {/* Custom nutrients */}
      {customValues.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 pt-2 border-t border-blue-100 text-xs text-blue-500">
          {customValues.map(([key, value]) => {
            const def = nutrientDefs.find((d) => d.key === key);
            return (
              <span key={key}>
                {def?.label ?? key} {fmt(value)}
                {def?.unit ?? ''}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Sub-component ─────────────────────────────────────────────────────────────

const MacroCell: React.FC<{
  label: string;
  value: number;
  color: string;
}> = ({ label, value, color }) => (
  <div className="text-center">
    <div className={`font-semibold ${color}`}>{fmt(value)}g</div>
    <div className="text-blue-400 text-xs">{label}</div>
  </div>
);
