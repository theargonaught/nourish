import React, { useState } from 'react';
import { useIngredients } from '../hooks/useIngredients';
import { Ingredient } from '../types';
import { ArrowLeft } from 'lucide-react';

interface EditIngredientFormProps {
  ingredient: Ingredient;
  onClose: () => void;
}

const baseUnits = ['g', 'ml', 'fl oz', 'cup', 'tsp', 'tbsp', 'piece'] as const;

export const EditIngredientForm: React.FC<EditIngredientFormProps> = ({ ingredient, onClose }) => {
  const { updateIngredient } = useIngredients();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: ingredient.name,
    brand: ingredient.brand || '',
    baseUnit: ingredient.baseUnit,
    calories: ingredient.perUnit.calories,
    protein_g: ingredient.perUnit.protein_g,
    fat_g: ingredient.perUnit.fat_g,
    carbohydrates_g: ingredient.perUnit.carbohydrates_g,
    sugar_g: ingredient.perUnit.sugar_g,
    fiber_g: ingredient.perUnit.fiber_g,
    labelIngredients: ingredient.labelIngredients || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('_') || name.includes('calories') ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Please enter ingredient name');
      return;
    }

    setIsLoading(true);
    try {
      await updateIngredient(ingredient.id, {
        name: formData.name.trim(),
        brand: formData.brand.trim() || null,
        baseUnit: formData.baseUnit as typeof baseUnits[number],
        perUnit: {
          calories: formData.calories,
          protein_g: formData.protein_g,
          fat_g: formData.fat_g,
          carbohydrates_g: formData.carbohydrates_g,
          sugar_g: formData.sugar_g,
          fiber_g: formData.fiber_g,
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
      {/* Back Button */}
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Library
      </button>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Edit Ingredient</h2>
        <p className="text-gray-600 mb-6">Modify the nutrition information below</p>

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
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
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
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Base Unit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Base Unit *
            </label>
            <select
              name="baseUnit"
              value={formData.baseUnit}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {baseUnits.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              All nutrition values are per 1 {formData.baseUnit}
            </p>
          </div>

          {/* Nutrition Facts */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4">Nutrition per 1 {formData.baseUnit}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Calories *
                </label>
                <input
                  type="number"
                  name="calories"
                  value={formData.calories}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  name="protein_g"
                  value={formData.protein_g}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  name="fat_g"
                  value={formData.fat_g}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Carbohydrates (g)
                </label>
                <input
                  type="number"
                  name="carbohydrates_g"
                  value={formData.carbohydrates_g}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sugar (g)
                </label>
                <input
                  type="number"
                  name="sugar_g"
                  value={formData.sugar_g}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fiber (g)
                </label>
                <input
                  type="number"
                  name="fiber_g"
                  value={formData.fiber_g}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  step="0.1"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Label Ingredients */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label Ingredients (Optional)
            </label>
            <textarea
              name="labelIngredients"
              value={formData.labelIngredients}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};