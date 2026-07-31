import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Ingredient } from '../types';
import toast from 'react-hot-toast';

export const useIngredients = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Subscribe to ingredients in real-time
  useEffect(() => {
    setIsLoading(true);
    const q = query(collection(db, 'ingredients'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ingredientsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Ingredient[];
      
      // Sort by name
      ingredientsList.sort((a, b) => a.name.localeCompare(b.name));
      setIngredients(ingredientsList);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  // Add ingredient
  const addIngredient = useCallback(
    async (ingredientData: Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        const now = Timestamp.now();
        const docRef = await addDoc(collection(db, 'ingredients'), {
          ...ingredientData,
          createdAt: now,
          updatedAt: now,
        });
        toast.success(`${ingredientData.name} added!`);
        return docRef.id;
      } catch (error) {
        toast.error('Failed to add ingredient');
        console.error(error);
        throw error;
      }
    },
    []
  );

  // Update ingredient
  const updateIngredient = useCallback(
    async (id: string, updates: Partial<Ingredient>) => {
      try {
        const ingredientRef = doc(db, 'ingredients', id);
        await updateDoc(ingredientRef, {
          ...updates,
          updatedAt: Timestamp.now(),
        });
        toast.success('Ingredient updated!');
      } catch (error) {
        toast.error('Failed to update ingredient');
        console.error(error);
        throw error;
      }
    },
    []
  );

  // Delete ingredient
  const deleteIngredient = useCallback(async (id: string, name: string) => {
    try {
      await deleteDoc(doc(db, 'ingredients', id));
      toast.success(`${name} deleted`);
    } catch (error) {
      toast.error('Failed to delete ingredient');
      console.error(error);
      throw error;
    }
  }, []);

  return {
    ingredients,
    isLoading,
    addIngredient,
    updateIngredient,
    deleteIngredient,
  };
};