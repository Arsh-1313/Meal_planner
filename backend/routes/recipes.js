const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const { searchEdamamRecipes, getEdamamRecipeDetails } = require('../utils/apiHelpers');

// @route   GET /api/recipes/search
// @desc    Search recipes
// @access  Private
router.get('/search', auth, async (req, res) => {
    try {
        const { query, diet, health, mealType, time, calories } = req.query;
        
        if (!query) {
            return res.status(400).json({ message: 'Search query is required' });
        }

        const filters = {};
        if (diet) filters.diet = diet;
        if (health) filters.health = health;
        if (mealType) filters.mealType = mealType;
        if (time) filters.time = time;
        if (calories) filters.calories = calories;

        const recipes = await searchEdamamRecipes(query, filters);
        
        res.json({
            success: true,
            count: recipes.length,
            recipes
        });
    } catch (error) {
        console.error('Recipe search error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Error searching recipes' 
        });
    }
});

// @route   GET /api/recipes/:id
// @desc    Get recipe details
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const recipe = await getEdamamRecipeDetails(req.params.id);
        res.json({
            success: true,
            recipe
        });
    } catch (error) {
        console.error('Recipe details error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Error fetching recipe details' 
        });
    }
});

// @route   POST /api/recipes/save/:recipeId
// @desc    Save recipe to user's favorites
// @access  Private
router.post('/save/:recipeId', auth, async (req, res) => {
    try {
        const { recipeId } = req.params;
        const { title, image } = req.body;
        
        const user = await User.findById(req.user.userId);
        
        // Check if already saved
        const alreadySaved = user.savedRecipes.find(recipe => recipe.recipeId === recipeId);
        if (alreadySaved) {
            return res.status(400).json({ message: 'Recipe already saved' });
        }

        user.savedRecipes.push({
            recipeId,
            title,
            image,
            addedAt: new Date()
        });

        await user.save();
        res.json({ 
            success: true, 
            message: 'Recipe saved successfully',
            savedRecipes: user.savedRecipes 
        });
    } catch (error) {
        console.error('Save recipe error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error saving recipe' 
        });
    }
});

// @route   DELETE /api/recipes/unsave/:recipeId
// @desc    Remove recipe from user's favorites
// @access  Private
router.delete('/unsave/:recipeId', auth, async (req, res) => {
    try {
        const { recipeId } = req.params;
        
        const user = await User.findById(req.user.userId);
        
        user.savedRecipes = user.savedRecipes.filter(
            recipe => recipe.recipeId !== recipeId
        );

        await user.save();
        res.json({ 
            success: true, 
            message: 'Recipe removed successfully',
            savedRecipes: user.savedRecipes 
        });
    } catch (error) {
        console.error('Unsave recipe error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error removing recipe' 
        });
    }
});

module.exports = router;