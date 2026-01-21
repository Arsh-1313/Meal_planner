const axios = require('axios');

const EDAMAM_APP_ID = process.env.EDAMAM_APP_ID;
const EDAMAM_APP_KEY = process.env.EDAMAM_APP_KEY;

const searchEdamamRecipes = async (query, filters = {}) => {
    try {
        const baseUrl = 'https://api.edamam.com/api/recipes/v2';
        
        let url = `${baseUrl}?type=public&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}&q=${encodeURIComponent(query)}`;
        
        // Add filters
        if (filters.diet) url += `&diet=${filters.diet}`;
        if (filters.health) url += `&health=${filters.health}`;
        if (filters.mealType) url += `&mealType=${filters.mealType}`;
        if (filters.time) url += `&time=${filters.time}`;
        if (filters.calories) url += `&calories=${filters.calories}`;
        
        const response = await axios.get(url);
        
        // Transform response
        return response.data.hits.map(hit => ({
            id: hit.recipe.uri.split('#')[1] || hit.recipe.uri,
            title: hit.recipe.label,
            image: hit.recipe.image,
            source: hit.recipe.source,
            url: hit.recipe.url,
            dietLabels: hit.recipe.dietLabels || [],
            healthLabels: hit.recipe.healthLabels || [],
            ingredients: hit.recipe.ingredientLines || [],
            calories: Math.round(hit.recipe.calories),
            totalTime: hit.recipe.totalTime || 0,
            servings: hit.recipe.yield || 1,
            cuisineType: hit.recipe.cuisineType || [],
            dishType: hit.recipe.dishType || [],
            nutrients: hit.recipe.totalNutrients || {}
        }));
    } catch (error) {
        console.error('Edamam API Error:', error.message);
        throw new Error('Failed to fetch recipes from Edamam');
    }
};

const getEdamamRecipeDetails = async (recipeId) => {
    try {
        const url = `https://api.edamam.com/api/recipes/v2/${recipeId}?type=public&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}`;
        
        const response = await axios.get(url);
        const recipe = response.data.recipe;
        
        return {
            id: recipe.uri.split('#')[1] || recipe.uri,
            title: recipe.label,
            image: recipe.image,
            source: recipe.source,
            url: recipe.url,
            dietLabels: recipe.dietLabels || [],
            healthLabels: recipe.healthLabels || [],
            ingredients: recipe.ingredientLines || [],
            calories: Math.round(recipe.calories),
            totalTime: recipe.totalTime || 0,
            servings: recipe.yield || 1,
            cuisineType: recipe.cuisineType || [],
            dishType: recipe.dishType || [],
            nutrients: recipe.totalNutrients || {},
            cautions: recipe.cautions || [],
            instructions: recipe.instructions || []
        };
    } catch (error) {
        console.error('Edamam Details Error:', error.message);
        throw new Error('Failed to fetch recipe details');
    }
};

module.exports = {
    searchEdamamRecipes,
    getEdamamRecipeDetails
};