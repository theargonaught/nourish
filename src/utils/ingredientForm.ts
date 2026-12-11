export const baseUnits = ['g', 'ml', 'fl oz', 'cup', 'tsp', 'tbsp', 'piece'] as const;

export interface IngredientFormData {
  name: string;
  brand: string;
  baseUnit: (typeof baseUnits)[number];
  servingSize: number;
  calories: number;
  protein_g: number;
  fat_g: number;
  carbohydrates_g: number;
  sugar_g: number;
  fiber_g: number;
  labelIngredients: string;
}

export const emptyIngredientFormData = (name = ''): IngredientFormData => ({
  name,
  brand: '',
  baseUnit: 'g',
  servingSize: 0,
  calories: 0,
  protein_g: 0,
  fat_g: 0,
  carbohydrates_g: 0,
  sugar_g: 0,
  fiber_g: 0,
  labelIngredients: '',
});
