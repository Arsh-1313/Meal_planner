import { useState, useCallback } from 'react';
import axios from 'axios';

const useRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const searchRecipes = useCallback(async (query, filters = {}) => {
        if (!query.trim()) {
            setRecipes([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams({ query, ...filters });
            const response = await axios.get(`/api/recipes/search?${params}`);
            
            setRecipes(response.data.recipes);
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to search recipes');
            console.error('Recipe search error:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const getRecipeDetails = useCallback(async (recipeId) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/recipes/${recipeId}`);
            return response.data.recipe;
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch recipe details');
            console.error('Recipe details error:', error);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const saveRecipe = useCallback(async (recipeId, title, image) => {
        try {
            const response = await axios.post(`/api/recipes/save/${recipeId}`, {
                title,
                image
            });
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to save recipe' 
            };
        }
    }, []);

    const unsaveRecipe = useCallback(async (recipeId) => {
        try {
            const response = await axios.delete(`/api/recipes/unsave/${recipeId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to remove recipe' 
            };
        }
    }, []);

    return {
        recipes,
        loading,
        error,
        searchRecipes,
        getRecipeDetails,
        saveRecipe,
        unsaveRecipe
    };
};

export default useRecipes;