import { useState, useCallback } from 'react';
import axios from 'axios';

const useMealPlanner = () => {
    const [mealPlan, setMealPlan] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getMealPlan = useCallback(async (weekStart) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/meal-plans?weekStart=${weekStart.toISOString()}`);
            setMealPlan(response.data.mealPlan || {});
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch meal plan');
            console.error('Meal plan fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const addMeal = useCallback(async (day, mealType, recipe) => {
        try {
            const response = await axios.post('/api/meal-plans/add-meal', {
                day: day.toLowerCase(),
                mealType: mealType.toLowerCase(),
                recipe
            });

            setMealPlan(response.data.mealPlan);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to add meal' 
            };
        }
    }, []);

    const removeMeal = useCallback(async (day, mealType, recipeId) => {
        try {
            const response = await axios.delete(
                `/api/meal-plans/remove-meal/${day}/${mealType}/${recipeId}`
            );

            setMealPlan(response.data.mealPlan);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to remove meal' 
            };
        }
    }, []);

    const generateShoppingList = useCallback(async (weekStart) => {
        try {
            const response = await axios.post('/api/shopping-list/generate-from-plan', {
                weekStart: weekStart.toISOString()
            });
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to generate shopping list' 
            };
        }
    }, []);

    return {
        mealPlan,
        loading,
        error,
        getMealPlan,
        addMeal,
        removeMeal,
        generateShoppingList
    };
};

export default useMealPlanner;