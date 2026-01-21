const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const MealPlan = require('../models/MealPlan');
const User = require('../models/User');

// @route   GET /api/meal-plans
// @desc    Get user's meal plan for a specific week
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { weekStart } = req.query;
        
        if (!weekStart) {
            return res.status(400).json({ message: 'Week start date is required' });
        }

        const mealPlan = await MealPlan.findOne({
            userId: req.user.userId,
            weekStart: new Date(weekStart)
        });

        if (!mealPlan) {
            // Create a new empty meal plan if none exists
            const newMealPlan = new MealPlan({
                userId: req.user.userId,
                weekStart: new Date(weekStart),
                meals: {
                    monday: [],
                    tuesday: [],
                    wednesday: [],
                    thursday: [],
                    friday: [],
                    saturday: [],
                    sunday: []
                }
            });
            
            await newMealPlan.save();
            return res.json({ mealPlan: newMealPlan });
        }

        res.json({ mealPlan });
    } catch (error) {
        console.error('Get meal plan error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/meal-plans/add-meal
// @desc    Add a meal to the meal plan
// @access  Private
router.post('/add-meal', auth, async (req, res) => {
    try {
        const { day, mealType, recipe } = req.body;
        
        if (!day || !mealType || !recipe) {
            return res.status(400).json({ message: 'Day, meal type and recipe are required' });
        }

        // Get current week's meal plan (assuming current week)
        const currentDate = new Date();
        const weekStart = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
        
        let mealPlan = await MealPlan.findOne({
            userId: req.user.userId,
            weekStart
        });

        if (!mealPlan) {
            mealPlan = new MealPlan({
                userId: req.user.userId,
                weekStart,
                meals: {
                    monday: [],
                    tuesday: [],
                    wednesday: [],
                    thursday: [],
                    friday: [],
                    saturday: [],
                    sunday: []
                }
            });
        }

        // Add meal to the specified day and meal type
        const meal = {
            mealType: mealType.toLowerCase(),
            recipeId: recipe.id,
            title: recipe.title,
            image: recipe.image,
            readyInMinutes: recipe.totalTime || 30,
            servings: recipe.servings || 2,
            ingredients: recipe.ingredients || []
        };

        // Ensure the day exists in meals object
        if (!mealPlan.meals[day]) {
            mealPlan.meals[day] = [];
        }

        // Add the meal
        mealPlan.meals[day].push(meal);
        
        // Mark as modified
        mealPlan.markModified('meals');
        await mealPlan.save();

        res.json({
            success: true,
            message: 'Meal added successfully',
            mealPlan
        });
    } catch (error) {
        console.error('Add meal error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/meal-plans/remove-meal/:day/:mealType/:recipeId
// @desc    Remove a meal from the meal plan
// @access  Private
router.delete('/remove-meal/:day/:mealType/:recipeId', auth, async (req, res) => {
    try {
        const { day, mealType, recipeId } = req.params;
        
        // Get current week's meal plan
        const currentDate = new Date();
        const weekStart = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
        
        const mealPlan = await MealPlan.findOne({
            userId: req.user.userId,
            weekStart
        });

        if (!mealPlan) {
            return res.status(404).json({ message: 'Meal plan not found' });
        }

        // Remove the meal
        if (mealPlan.meals[day]) {
            mealPlan.meals[day] = mealPlan.meals[day].filter(
                meal => !(meal.mealType === mealType && meal.recipeId === recipeId)
            );
            
            // Mark as modified
            mealPlan.markModified('meals');
            await mealPlan.save();
        }

        res.json({
            success: true,
            message: 'Meal removed successfully',
            mealPlan
        });
    } catch (error) {
        console.error('Remove meal error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/meal-plans/clear-day/:day
// @desc    Clear all meals for a specific day
// @access  Private
router.put('/clear-day/:day', auth, async (req, res) => {
    try {
        const { day } = req.params;
        
        // Get current week's meal plan
        const currentDate = new Date();
        const weekStart = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
        
        const mealPlan = await MealPlan.findOne({
            userId: req.user.userId,
            weekStart
        });

        if (!mealPlan) {
            return res.status(404).json({ message: 'Meal plan not found' });
        }

        // Clear the day
        if (mealPlan.meals[day]) {
            mealPlan.meals[day] = [];
            mealPlan.markModified('meals');
            await mealPlan.save();
        }

        res.json({
            success: true,
            message: `Cleared all meals for ${day}`,
            mealPlan
        });
    } catch (error) {
        console.error('Clear day error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;