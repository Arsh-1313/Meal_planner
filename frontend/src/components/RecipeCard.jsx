import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import useRecipes from '../hooks/useRecipes';
import { 
    FaHeart, 
    FaHeartBroken, 
    FaClock, 
    FaFire, 
    FaUsers,
    FaEye,
    FaCalendarAlt,
    FaShoppingCart
} from 'react-icons/fa';

const RecipeCard = ({ recipe }) => {
    const { user } = useAuth();
    const { saveRecipe, unsaveRecipe } = useRecipes();
    const [isSaved, setIsSaved] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    // Check if recipe is saved on component mount
    React.useEffect(() => {
        if (user && recipe) {
            const saved = user.savedRecipes?.some(r => r.recipeId === recipe.id);
            setIsSaved(saved);
        }
    }, [user, recipe]);

    const handleSaveRecipe = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            toast.error('Please login to save recipes');
            return;
        }

        if (isSaved) {
            const result = await unsaveRecipe(recipe.id);
            if (result.success) {
                setIsSaved(false);
                toast.success('Recipe removed from saved');
            }
        } else {
            const result = await saveRecipe(recipe.id, recipe.title, recipe.image);
            if (result.success) {
                setIsSaved(true);
                toast.success('Recipe saved to favorites');
            }
        }
    };

    const handleAddToMealPlan = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toast.info('Add to meal plan feature coming soon!');
    };

    const handleAddToShoppingList = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toast.info('Add to shopping list feature coming soon!');
    };

    if (!recipe) return null;

    return (
        <div 
            className="recipe-card"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Recipe Image */}
            <div className="recipe-image-container">
                <Link to={`/recipe/${recipe.id}`}>
                    <img 
                        src={recipe.image} 
                        alt={recipe.title} 
                        className="recipe-image"
                    />
                </Link>
                
                {/* Save Button */}
                <button 
                    onClick={handleSaveRecipe}
                    className={`save-button ${isSaved ? 'saved' : ''}`}
                    title={isSaved ? 'Remove from saved' : 'Save recipe'}
                >
                    {isSaved ? <FaHeartBroken /> : <FaHeart />}
                </button>

                {/* Quick Actions on Hover */}
                {isHovered && (
                    <div className="quick-actions">
                        <button 
                            onClick={handleAddToMealPlan}
                            className="quick-action-btn"
                            title="Add to meal plan"
                        >
                            <FaCalendarAlt />
                        </button>
                        <button 
                            onClick={handleAddToShoppingList}
                            className="quick-action-btn"
                            title="Add to shopping list"
                        >
                            <FaShoppingCart />
                        </button>
                        <Link 
                            to={`/recipe/${recipe.id}`}
                            className="quick-action-btn view-btn"
                            title="View details"
                        >
                            <FaEye />
                        </Link>
                    </div>
                )}
            </div>

            {/* Recipe Info */}
            <div className="recipe-info">
                <h3 className="recipe-title">
                    <Link to={`/recipe/${recipe.id}`}>
                        {recipe.title.length > 50 ? `${recipe.title.substring(0, 50)}...` : recipe.title}
                    </Link>
                </h3>
                
                <p className="recipe-source">{recipe.source || 'Unknown Source'}</p>

                {/* Recipe Meta */}
                <div className="recipe-meta">
                    <div className="meta-item">
                        <FaClock />
                        <span>{recipe.totalTime || 30} min</span>
                    </div>
                    <div className="meta-item">
                        <FaFire />
                        <span>{Math.round(recipe.calories || 0)} cal</span>
                    </div>
                    <div className="meta-item">
                        <FaUsers />
                        <span>{recipe.servings || 2} servings</span>
                    </div>
                </div>

                {/* Dietary Tags */}
                {recipe.dietLabels && recipe.dietLabels.length > 0 && (
                    <div className="dietary-tags">
                        {recipe.dietLabels.slice(0, 2).map((label, index) => (
                            <span key={index} className="diet-tag">
                                {label}
                            </span>
                        ))}
                    </div>
                )}

                {/* Ingredients Preview */}
                {recipe.ingredients && (
                    <div className="ingredients-preview">
                        <p className="ingredients-title">Ingredients:</p>
                        <div className="ingredients-list">
                            {recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                                <span key={index} className="ingredient-chip">
                                    {ingredient.split(' ').slice(0, 3).join(' ')}...
                                </span>
                            ))}
                            {recipe.ingredients.length > 3 && (
                                <span className="ingredient-more">
                                    +{recipe.ingredients.length - 3} more
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="recipe-actions">
                    <Link 
                        to={`/recipe/${recipe.id}`} 
                        className="btn btn-primary btn-sm btn-block"
                    >
                        <FaEye /> View Recipe
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RecipeCard;