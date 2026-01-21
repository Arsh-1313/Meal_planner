// Format time in minutes to readable format
export const formatTime = (minutes) => {
    if (!minutes || minutes === 0) return 'N/A';
    if (minutes < 60) return `${minutes} min`;
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

// Format calories
export const formatCalories = (calories) => {
    if (!calories) return 'N/A';
    return Math.round(calories).toLocaleString();
};

// Filter recipes based on dietary restrictions
export const filterByDietaryRestrictions = (recipes, restrictions) => {
    if (!restrictions || restrictions.length === 0) return recipes;
    
    return recipes.filter(recipe => {
        return restrictions.every(restriction => 
            recipe.healthLabels?.includes(restriction) || 
            recipe.dietLabels?.includes(restriction)
        );
    });
};

// Generate shopping list from meal plan
export const generateShoppingListFromMeals = (mealPlan) => {
    const allIngredients = [];
    
    // Flatten all meals and extract ingredients
    Object.values(mealPlan).forEach(day => {
        Object.values(day).forEach(meal => {
            if (meal.ingredients) {
                allIngredients.push(...meal.ingredients);
            }
        });
    });
    
    // Group and count ingredients
    const ingredientMap = {};
    allIngredients.forEach(ingredient => {
        ingredientMap[ingredient] = (ingredientMap[ingredient] || 0) + 1;
    });
    
    return Object.entries(ingredientMap).map(([name, quantity]) => ({
        name,
        quantity: `${quantity}`,
        unit: '',
        category: 'other',
        purchased: false
    }));
};

// Parse ingredients for shopping list
export const parseIngredient = (ingredientString) => {
    // Simple parsing - in real app, you'd use more complex logic
    const parts = ingredientString.toLowerCase().split(' ');
    const quantity = parts[0].match(/\d+/) ? parts[0] : '1';
    const unit = parts[1] || '';
    const name = parts.slice(2).join(' ') || ingredientString;
    
    return { quantity, unit, name };
};

// Get dietary restriction options
export const getDietaryOptions = () => [
    { value: 'balanced', label: 'Balanced' },
    { value: 'high-protein', label: 'High Protein' },
    { value: 'low-carb', label: 'Low Carb' },
    { value: 'low-fat', label: 'Low Fat' },
    { value: 'low-sodium', label: 'Low Sodium' }
];

// Get health label options
export const getHealthOptions = () => [
    { value: 'vegan', label: 'Vegan' },
    { value: 'vegetarian', label: 'Vegetarian' },
    { value: 'sugar-conscious', label: 'Sugar Conscious' },
    { value: 'peanut-free', label: 'Peanut Free' },
    { value: 'tree-nut-free', label: 'Tree Nut Free' },
    { value: 'alcohol-free', label: 'Alcohol Free' },
    { value: 'dairy-free', label: 'Dairy Free' },
    { value: 'egg-free', label: 'Egg Free' },
    { value: 'gluten-free', label: 'Gluten Free' },
    { value: 'soy-free', label: 'Soy Free' },
    { value: 'fish-free', label: 'Fish Free' },
    { value: 'shellfish-free', label: 'Shellfish Free' }
];

// Get meal type options
export const getMealTypeOptions = () => [
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'dinner', label: 'Dinner' },
    { value: 'snack', label: 'Snack' },
    { value: 'teatime', label: 'Teatime' }
];

// Get cuisine type options
export const getCuisineOptions = () => [
    { value: 'american', label: 'American' },
    { value: 'asian', label: 'Asian' },
    { value: 'british', label: 'British' },
    { value: 'caribbean', label: 'Caribbean' },
    { value: 'central europe', label: 'Central Europe' },
    { value: 'chinese', label: 'Chinese' },
    { value: 'eastern europe', label: 'Eastern Europe' },
    { value: 'french', label: 'French' },
    { value: 'indian', label: 'Indian' },
    { value: 'italian', label: 'Italian' },
    { value: 'japanese', label: 'Japanese' },
    { value: 'kosher', label: 'Kosher' },
    { value: 'mediterranean', label: 'Mediterranean' },
    { value: 'mexican', label: 'Mexican' },
    { value: 'middle eastern', label: 'Middle Eastern' },
    { value: 'nordic', label: 'Nordic' },
    { value: 'south american', label: 'South American' },
    { value: 'south east asian', label: 'South East Asian' }
];