const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// @route   PUT /api/users/dietary-restrictions
// @desc    Update user dietary restrictions
// @access  Private
router.put('/dietary-restrictions', auth, async (req, res) => {
    try {
        const { dietaryRestrictions } = req.body;
        
        const user = await User.findById(req.user.userId);
        user.dietaryRestrictions = dietaryRestrictions || [];
        
        await user.save();
        res.json({
            success: true,
            dietaryRestrictions: user.dietaryRestrictions
        });
    } catch (error) {
        console.error('Update dietary restrictions error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating dietary restrictions' 
        });
    }
});

// @route   GET /api/users/saved-recipes
// @desc    Get user's saved recipes
// @access  Private
router.get('/saved-recipes', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('savedRecipes');
        res.json({
            success: true,
            savedRecipes: user.savedRecipes || []
        });
    } catch (error) {
        console.error('Get saved recipes error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching saved recipes' 
        });
    }
});

module.exports = router;