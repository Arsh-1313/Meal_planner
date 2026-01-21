const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
    mealType: {
        type: String,
        enum: ['breakfast', 'lunch', 'dinner', 'snack'],
        required: true
    },
    recipeId: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    image: String,
    readyInMinutes: {
        type: Number,
        default: 30
    },
    servings: {
        type: Number,
        default: 2
    },
    ingredients: [String]
});

const mealPlanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    weekStart: {
        type: Date,
        required: true
    },
    meals: {
        monday: [mealSchema],
        tuesday: [mealSchema],
        wednesday: [mealSchema],
        thursday: [mealSchema],
        friday: [mealSchema],
        saturday: [mealSchema],
        sunday: [mealSchema]
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt timestamp on save
mealPlanSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('MealPlan', mealPlanSchema);