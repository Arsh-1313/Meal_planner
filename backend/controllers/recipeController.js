const axios = require('axios');

const EDAMAM_BASE_URL = 'https://api.edamam.com/api/recipes/v2';
const APP_ID = process.env.EDAMAM_APP_ID;
const APP_KEY = process.env.EDAMAM_APP_KEY;

// Search recipes
exports.searchRecipes = async (req, res) => {
    try {
        const { query, diet, health, mealType, time } = req.query;
        
        let url = `${EDAMAM_BASE_URL}?type=public&app_id=${APP_ID}&app_key=${APP_KEY}`;
        
        if (query) url += `&q=${encodeURIComponent(query)}`;
        if (diet) url += `&diet=${diet}`;
        if (health) url += `&health=${health}`;
        if (mealType) url += `&mealType=${mealType}`;
        if (time) url += `&time=${time}`;
        
        const response = await axios.get(url);
        
        // Transform data for easier frontend use
        const recipes = response.data.hits.map(hit => ({
            id: hit.recipe.uri.split('#')[1],
            title: hit.recipe.label,
            image: hit.recipe.image,
            source: hit.recipe.source,
            url: hit.recipe.url,
            dietLabels: hit.recipe.dietLabels,
            healthLabels: hit.recipe.healthLabels,
            ingredients: hit.recipe.ingredientLines,
            calories: hit.recipe.calories,
            totalTime: hit.recipe.totalTime,
            servings: hit.recipe.yield,
            nutrients: hit.recipe.totalNutrients
        }));
        
        res.json({
            success: true,
            count: recipes.length,
            recipes
        });
    } catch (error) {
        console.error('Recipe search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching recipes'
        });
    }
};

// Get recipe details
exports.getRecipeDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const url = `${EDAMAM_BASE_URL}/${id}?type=public&app_id=${APP_ID}&app_key=${APP_KEY}`;
        
        const response = await axios.get(url);
        const recipe = response.data.recipe;
        
        const detailedRecipe = {
            id: recipe.uri.split('#')[1],
            title: recipe.label,
            image: recipe.image,
            source: recipe.source,
            url: recipe.url,
            dietLabels: recipe.dietLabels,
            healthLabels: recipe.healthLabels,
            ingredients: recipe.ingredientLines,
            calories: recipe.calories,
            totalTime: recipe.totalTime,
            servings: recipe.yield,
            nutrients: recipe.totalNutrients,
            instructions: recipe.instructions || [],
            cautions: recipe.cautions
        };
        
        res.json({
            success: true,
            recipe: detailedRecipe
        });
    } catch (error) {
        console.error('Recipe details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching recipe details'
        });
    }
};