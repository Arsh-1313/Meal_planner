const mongoose = require('mongoose');

const shoppingListItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: String,
        default: '1'
    },
    unit: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        enum: ['produce', 'dairy', 'meat', 'pantry', 'other'],
        default: 'other'
    },
    purchased: {
        type: Boolean,
        default: false
    },
    recipeId: String,
    addedAt: {
        type: Date,
        default: Date.now
    }
});

const shoppingListSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [shoppingListItemSchema],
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
shoppingListSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('ShoppingList', shoppingListSchema);