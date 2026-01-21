import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useAuth } from '../context/AuthContext';
import { FaPlus, FaTrash, FaUtensils } from 'react-icons/fa';

const MealPlanner = () => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [mealPlan, setMealPlan] = useState({});
    const [showRecipeSearch, setShowRecipeSearch] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const { authToken } = useAuth();

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

    const fetchMealPlan = async (weekStart) => {
        try {
            const response = await axios.get(`/api/meal-plans?weekStart=${weekStart.toISOString()}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setMealPlan(response.data.mealPlan || {});
        } catch (error) {
            console.error('Error fetching meal plan:', error);
        }
    };

    const addMeal = async (day, mealType, recipe) => {
        try {
            const response = await axios.post('/api/meal-plans/add-meal', {
                day: day.toLowerCase(),
                mealType: mealType.toLowerCase(),
                recipe
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setMealPlan(response.data.mealPlan);
        } catch (error) {
            console.error('Error adding meal:', error);
        }
    };

    const removeMeal = async (day, mealType, recipeId) => {
        try {
            const response = await axios.delete(`/api/meal-plans/remove-meal/${day}/${mealType}/${recipeId}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setMealPlan(response.data.mealPlan);
        } catch (error) {
            console.error('Error removing meal:', error);
        }
    };

    const searchRecipesForMeal = async (query) => {
        try {
            const response = await axios.get(`/api/recipes/search?query=${query}&mealType=${mealType.toLowerCase()}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setSearchResults(response.data.recipes);
        } catch (error) {
            console.error('Error searching recipes:', error);
        }
    };

    const generateShoppingList = async () => {
        try {
            const response = await axios.post('/api/shopping-list/generate-from-plan', 
                { weekStart: selectedDate },
                { headers: { Authorization: `Bearer ${authToken}` } }
            );
            alert('Shopping list generated successfully!');
        } catch (error) {
            console.error('Error generating shopping list:', error);
        }
    };

    return (
        <div className="meal-planner">
            <div className="planner-header">
                <h1><FaUtensils /> Meal Planner</h1>
                <button onClick={generateShoppingList} className="btn btn-success">
                    Generate Shopping List
                </button>
            </div>

            <div className="planner-content">
                <div className="calendar-section">
                    <h3>Select Week</h3>
                    <Calendar
                        onChange={setSelectedDate}
                        value={selectedDate}
                        view="month"
                    />
                </div>

                <div className="meal-grid">
                    <div className="days-header">
                        {days.map(day => (
                            <div key={day} className="day-header">
                                {day}
                            </div>
                        ))}
                    </div>

                    {mealTypes.map(mealType => (
                        <div key={mealType} className="meal-type-row">
                            <div className="meal-type-header">{mealType}</div>
                            {days.map(day => (
                                <div key={`${day}-${mealType}`} className="meal-slot">
                                    <div className="meal-slot-header">
                                        <button 
                                            onClick={() => setShowRecipeSearch({ day, mealType })}
                                            className="btn btn-sm"
                                        >
                                            <FaPlus /> Add
                                        </button>
                                    </div>
                                    {mealPlan[day.toLowerCase()]?.[mealType.toLowerCase()]?.map(meal => (
                                        <div key={meal.recipeId} className="meal-item">
                                            <img src={meal.image} alt={meal.title} className="meal-image" />
                                            <div className="meal-info">
                                                <span>{meal.title}</span>
                                                <button 
                                                    onClick={() => removeMeal(day, mealType, meal.recipeId)}
                                                    className="btn btn-sm btn-danger"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Recipe Search Modal */}
            {showRecipeSearch && (
                <div className="modal">
                    <div className="modal-content">
                        <h3>Add {showRecipeSearch.mealType} for {showRecipeSearch.day}</h3>
                        <input
                            type="text"
                            placeholder="Search recipes..."
                            onChange={(e) => searchRecipesForMeal(e.target.value)}
                            className="form-control"
                        />
                        <div className="search-results">
                            {searchResults.map(recipe => (
                                <div key={recipe.id} className="recipe-option">
                                    <img src={recipe.image} alt={recipe.title} />
                                    <span>{recipe.title}</span>
                                    <button 
                                        onClick={() => {
                                            addMeal(showRecipeSearch.day, showRecipeSearch.mealType, recipe);
                                            setShowRecipeSearch(false);
                                        }}
                                        className="btn btn-sm btn-primary"
                                    >
                                        Add
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button 
                            onClick={() => setShowRecipeSearch(false)}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MealPlanner;