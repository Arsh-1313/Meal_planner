import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import useRecipes from '../hooks/useRecipes';
import { 
    FaClock, 
    FaFire, 
    FaUsers, 
    FaHeart, 
    FaHeartBroken,
    FaShoppingCart,
    FaList,
    FaPrint,
    FaShareAlt,
    FaArrowLeft
} from 'react-icons/fa';

const RecipeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { getRecipeDetails, saveRecipe, unsaveRecipe } = useRecipes();
    
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        const fetchRecipe = async () => {
            setLoading(true);
            const recipeData = await getRecipeDetails(id);
            setRecipe(recipeData);
            
            // Check if recipe is saved
            if (user && recipeData) {
                const saved = user.savedRecipes?.some(r => r.recipeId === id);
                setIsSaved(saved);
            }
            
            setLoading(false);
        };

        fetchRecipe();
    }, [id, user]);

    const handleSaveRecipe = async () => {
        if (!user) {
            toast.error('Please login to save recipes');
            navigate('/login');
            return;
        }

        if (isSaved) {
            const result = await unsaveRecipe(id);
            if (result.success) {
                setIsSaved(false);
                toast.success('Recipe removed from saved');
            } else {
                toast.error(result.message);
            }
        } else {
            const result = await saveRecipe(id, recipe.title, recipe.image);
            if (result.success) {
                setIsSaved(true);
                toast.success('Recipe saved to favorites');
            } else {
                toast.error(result.message);
            }
        }
    };

    const addToShoppingList = () => {
        // Implementation for adding ingredients to shopping list
        toast.info('Feature coming soon!');
    };

    const printRecipe = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading recipe details...</p>
            </div>
        );
    }

    if (!recipe) {
        return (
            <div className="error-container">
                <h2>Recipe Not Found</h2>
                <button onClick={() => navigate(-1)} className="btn btn-primary">
                    <FaArrowLeft /> Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="recipe-details-page">
            <button 
                onClick={() => navigate(-1)} 
                className="back-btn"
            >
                <FaArrowLeft /> Back to Recipes
            </button>

            {/* Recipe Header */}
            <div className="recipe-header">
                <div className="recipe-image-container">
                    <img 
                        src={recipe.image} 
                        alt={recipe.title} 
                        className="recipe-main-image"
                    />
                    <button 
                        onClick={handleSaveRecipe}
                        className="save-recipe-btn"
                    >
                        {isSaved ? (
                            <>
                                <FaHeartBroken /> Remove from Saved
                            </>
                        ) : (
                            <>
                                <FaHeart /> Save Recipe
                            </>
                        )}
                    </button>
                </div>

                <div className="recipe-info-header">
                    <h1 className="recipe-title">{recipe.title}</h1>
                    
                    <div className="recipe-meta-grid">
                        <div className="meta-item">
                            <FaClock className="meta-icon" />
                            <div className="meta-content">
                                <span className="meta-label">Prep Time</span>
                                <span className="meta-value">{recipe.totalTime || 30} min</span>
                            </div>
                        </div>
                        
                        <div className="meta-item">
                            <FaFire className="meta-icon" />
                            <div className="meta-content">
                                <span className="meta-label">Calories</span>
                                <span className="meta-value">{Math.round(recipe.calories)} cal</span>
                            </div>
                        </div>
                        
                        <div className="meta-item">
                            <FaUsers className="meta-icon" />
                            <div className="meta-content">
                                <span className="meta-label">Servings</span>
                                <span className="meta-value">{recipe.servings} people</span>
                            </div>
                        </div>
                        
                        <div className="meta-item">
                            <span className="meta-label">Source</span>
                            <a 
                                href={recipe.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="source-link"
                            >
                                {recipe.source}
                            </a>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="recipe-actions">
                        <button onClick={addToShoppingList} className="btn btn-secondary">
                            <FaShoppingCart /> Add to Shopping List
                        </button>
                        <button onClick={printRecipe} className="btn btn-outline">
                            <FaPrint /> Print Recipe
                        </button>
                        <button className="btn btn-outline">
                            <FaShareAlt /> Share
                        </button>
                    </div>
                </div>
            </div>

            {/* Recipe Content */}
            <div className="recipe-content-grid">
                {/* Ingredients */}
                <div className="ingredients-section">
                    <h2>Ingredients</h2>
                    <div className="ingredients-list">
                        {recipe.ingredients?.map((ingredient, index) => (
                            <div key={index} className="ingredient-item">
                                <input 
                                    type="checkbox" 
                                    id={`ingredient-${index}`}
                                    className="ingredient-checkbox"
                                />
                                <label htmlFor={`ingredient-${index}`}>
                                    {ingredient}
                                </label>
                            </div>
                        ))}
                    </div>
                    <button 
                        onClick={addToShoppingList}
                        className="btn btn-primary btn-block"
                    >
                        <FaList /> Add All to Shopping List
                    </button>
                </div>

                {/* Instructions & Nutrition */}
                <div className="details-main">
                    {/* Instructions */}
                    {recipe.instructions && recipe.instructions.length > 0 && (
                        <div className="instructions-section">
                            <h2>Instructions</h2>
                            <div className="instructions-list">
                                {recipe.instructions.map((instruction, index) => (
                                    <div key={index} className="instruction-step">
                                        <div className="step-number">{index + 1}</div>
                                        <p>{instruction}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Nutrition Facts */}
                    <div className="nutrition-section">
                        <h2>Nutrition Facts</h2>
                        <div className="nutrition-grid">
                            {recipe.nutrients && Object.entries(recipe.nutrients).map(([key, nutrient]) => (
                                <div key={key} className="nutrient-item">
                                    <span className="nutrient-name">{nutrient.label}</span>
                                    <span className="nutrient-value">
                                        {Math.round(nutrient.quantity)} {nutrient.unit}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Dietary Labels */}
                    {recipe.dietLabels && recipe.dietLabels.length > 0 && (
                        <div className="dietary-section">
                            <h3>Dietary Information</h3>
                            <div className="dietary-tags">
                                {recipe.dietLabels.map((label, index) => (
                                    <span key={index} className="dietary-tag">
                                        {label}
                                    </span>
                                ))}
                                {recipe.healthLabels?.map((label, index) => (
                                    <span key={`health-${index}`} className="health-tag">
                                        {label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecipeDetails;