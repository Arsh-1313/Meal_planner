const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ShoppingList = require('../models/ShoppingList');
const MealPlan = require('../models/MealPlan');

// @route   GET /api/shopping-list
// @desc    Get user's shopping list
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let shoppingList = await ShoppingList.findOne({ userId: req.user.userId });

        if (!shoppingList) {
            shoppingList = new ShoppingList({
                userId: req.user.userId,
                items: []
            });
            await shoppingList.save();
        }

        res.json({
            success: true,
            items: shoppingList.items,
            createdAt: shoppingList.createdAt,
            updatedAt: shoppingList.updatedAt
        });
    } catch (error) {
        console.error('Get shopping list error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/shopping-list/add-item
// @desc    Add item to shopping list
// @access  Private
router.post('/add-item', auth, async (req, res) => {
    try {
        const { name, quantity, unit, category, recipeId } = req.body;
        
        if (!name) {
            return res.status(400).json({ message: 'Item name is required' });
        }

        let shoppingList = await ShoppingList.findOne({ userId: req.user.userId });

        if (!shoppingList) {
            shoppingList = new ShoppingList({
                userId: req.user.userId,
                items: []
            });
        }

        // Check if item already exists
        const existingItem = shoppingList.items.find(
            item => item.name.toLowerCase() === name.toLowerCase()
        );

        if (existingItem) {
            // Update quantity if item exists
            existingItem.quantity = quantity || existingItem.quantity;
            existingItem.unit = unit || existingItem.unit;
            existingItem.category = category || existingItem.category;
        } else {
            // Add new item
            shoppingList.items.push({
                name,
                quantity: quantity || '1',
                unit: unit || '',
                category: category || 'other',
                purchased: false,
                recipeId: recipeId || null
            });
        }

        shoppingList.updatedAt = new Date();
        await shoppingList.save();

        res.json({
            success: true,
            message: 'Item added to shopping list',
            items: shoppingList.items
        });
    } catch (error) {
        console.error('Add item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/shopping-list/toggle/:itemId
// @desc    Toggle item purchased status
// @access  Private
router.put('/toggle/:itemId', auth, async (req, res) => {
    try {
        const { itemId } = req.params;

        const shoppingList = await ShoppingList.findOne({ userId: req.user.userId });

        if (!shoppingList) {
            return res.status(404).json({ message: 'Shopping list not found' });
        }

        const item = shoppingList.items.id(itemId);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        item.purchased = !item.purchased;
        shoppingList.updatedAt = new Date();
        await shoppingList.save();

        res.json({
            success: true,
            message: 'Item updated',
            items: shoppingList.items
        });
    } catch (error) {
        console.error('Toggle item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/shopping-list/remove/:itemId
// @desc    Remove item from shopping list
// @access  Private
router.delete('/remove/:itemId', auth, async (req, res) => {
    try {
        const { itemId } = req.params;

        const shoppingList = await ShoppingList.findOne({ userId: req.user.userId });

        if (!shoppingList) {
            return res.status(404).json({ message: 'Shopping list not found' });
        }

        shoppingList.items = shoppingList.items.filter(
            item => item._id.toString() !== itemId
        );
        
        shoppingList.updatedAt = new Date();
        await shoppingList.save();

        res.json({
            success: true,
            message: 'Item removed',
            items: shoppingList.items
        });
    } catch (error) {
        console.error('Remove item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/shopping-list/clear-completed
// @desc    Clear all purchased items
// @access  Private
router.delete('/clear-completed', auth, async (req, res) => {
    try {
        const shoppingList = await ShoppingList.findOne({ userId: req.user.userId });

        if (!shoppingList) {
            return res.status(404).json({ message: 'Shopping list not found' });
        }

        shoppingList.items = shoppingList.items.filter(item => !item.purchased);
        shoppingList.updatedAt = new Date();
        await shoppingList.save();

        res.json({
            success: true,
            message: 'Cleared purchased items',
            items: shoppingList.items
        });
    } catch (error) {
        console.error('Clear completed error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/shopping-list/generate-from-plan
// @desc    Generate shopping list from meal plan
// @access  Private
router.post('/generate-from-plan', auth, async (req, res) => {
    try {
        const { weekStart } = req.body;
        
        // Get current meal plan
        const currentDate = new Date();
        const targetWeekStart = weekStart ? new Date(weekStart) : 
            new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
        
        const mealPlan = await MealPlan.findOne({
            userId: req.user.userId,
            weekStart: targetWeekStart
        });

        if (!mealPlan) {
            return res.status(404).json({ message: 'No meal plan found for this week' });
        }

        // Collect all ingredients from meal plan
        const allIngredients = [];
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        
        days.forEach(day => {
            if (mealPlan.meals[day]) {
                mealPlan.meals[day].forEach(meal => {
                    if (meal.ingredients && Array.isArray(meal.ingredients)) {
                        allIngredients.push(...meal.ingredients);
                    }
                });
            }
        });

        // Get or create shopping list
        let shoppingList = await ShoppingList.findOne({ userId: req.user.userId });
        if (!shoppingList) {
            shoppingList = new ShoppingList({
                userId: req.user.userId,
                items: []
            });
        }

        // Add ingredients to shopping list
        const existingItems = shoppingList.items.map(item => item.name.toLowerCase());
        
        allIngredients.forEach(ingredient => {
            // Simple parsing - in real app, you'd want more sophisticated parsing
            if (!existingItems.includes(ingredient.toLowerCase())) {
                shoppingList.items.push({
                    name: ingredient,
                    quantity: '1',
                    unit: '',
                    category: 'other',
                    purchased: false
                });
            }
        });

        shoppingList.updatedAt = new Date();
        await shoppingList.save();

        res.json({
            success: true,
            message: 'Shopping list generated from meal plan',
            items: shoppingList.items,
            addedCount: allIngredients.length
        });
    } catch (error) {
        console.error('Generate shopping list error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;