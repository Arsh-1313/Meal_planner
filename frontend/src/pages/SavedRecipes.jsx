import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import useRecipes from '../hooks/useRecipes';
import { 
    FaHeart, 
    FaTrash, 
    FaEye, 
    FaSearch, 
    FaFilter, 
    FaClock, 
    FaFire, 
    FaUsers,
    FaSort,
    FaCalendarAlt,
    FaShoppingCart
} from 'react-icons/fa';

const SavedRecipes = () => {
    const { user } = useAuth();
    const { getRecipeDetails, unsaveRecipe } = useRecipes();
    const [savedRecipes, setSavedRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filteredRecipes, setFilteredRecipes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('recent');
    const [selectedRecipes, setSelectedRecipes] = useState([]);

    useEffect(() => {
        fetchSavedRecipes();
    }, [user]);

    useEffect(() => {
        filterAndSortRecipes();
    }, [savedRecipes, searchTerm, selectedCategory, sortBy]);

    const fetchSavedRecipes = async () => {
        try {
            setLoading(true);
            const response = await userAPI.getSavedRecipes();
            const recipes = response.data.savedRecipes || [];
            
            // Fetch additional details for each saved recipe
            const recipesWithDetails = await Promise.all(
                recipes.map(async (recipe) => {
                    try {
                        const details = await getRecipeDetails(recipe.recipeId);
                        return {
                            ...recipe,
                            ...details,
                            id: recipe.recipeId
                        };
                    } catch (error) {
                        console.error('Error fetching recipe details:', error);
                        return recipe;
                    }
                })
            );
            
            setSavedRecipes(recipesWithDetails);
        } catch (error) {
            console.error('Error fetching saved recipes:', error);
            toast.error('Failed to load saved recipes');
        } finally {
            setLoading(false);
        }
    };

    const filterAndSortRecipes = () => {
        let filtered = [...savedRecipes];

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(recipe =>
                recipe.title.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by category
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(recipe =>
                recipe.dietLabels?.includes(selectedCategory) ||
                recipe.healthLabels?.includes(selectedCategory)
            );
        }

        // Sort recipes
        switch (sortBy) {
            case 'recent':
                filtered.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
                break;
            case 'name':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'time':
                filtered.sort((a, b) => (a.totalTime || 0) - (b.totalTime || 0));
                break;
            case 'calories':
                filtered.sort((a, b) => (a.calories || 0) - (b.calories || 0));
                break;
            default:
                break;
        }

        setFilteredRecipes(filtered);
    };

    const handleUnsaveRecipe = async (recipeId, recipeTitle) => {
        if (window.confirm(`Are you sure you want to remove "${recipeTitle}" from saved recipes?`)) {
            try {
                const result = await unsaveRecipe(recipeId);
                if (result.success) {
                    setSavedRecipes(prev => prev.filter(recipe => recipe.recipeId !== recipeId));
                    toast.success('Recipe removed from saved');
                } else {
                    toast.error(result.message);
                }
            } catch (error) {
                toast.error('Failed to remove recipe');
            }
        }
    };

    const handleUnsaveMultiple = async () => {
        if (selectedRecipes.length === 0) {
            toast.warning('No recipes selected');
            return;
        }

        if (window.confirm(`Are you sure you want to remove ${selectedRecipes.length} recipe(s) from saved?`)) {
            try {
                const promises = selectedRecipes.map(recipeId => unsaveRecipe(recipeId));
                await Promise.all(promises);
                
                setSavedRecipes(prev => prev.filter(recipe => !selectedRecipes.includes(recipe.recipeId)));
                setSelectedRecipes([]);
                toast.success(`${selectedRecipes.length} recipe(s) removed`);
            } catch (error) {
                toast.error('Failed to remove recipes');
            }
        }
    };

    const handleSelectAll = () => {
        if (selectedRecipes.length === filteredRecipes.length) {
            setSelectedRecipes([]);
        } else {
            setSelectedRecipes(filteredRecipes.map(recipe => recipe.recipeId));
        }
    };

    const handleSelectRecipe = (recipeId) => {
        setSelectedRecipes(prev => 
            prev.includes(recipeId) 
                ? prev.filter(id => id !== recipeId)
                : [...prev, recipeId]
        );
    };

    const addToMealPlan = async (recipe) => {
        toast.info('Feature coming soon! Add to meal planner will be available soon.');
    };

    const addToShoppingList = async (recipe) => {
        toast.info('Feature coming soon! Add to shopping list will be available soon.');
    };

    const getCategories = () => {
        const categories = new Set();
        savedRecipes.forEach(recipe => {
            if (recipe.dietLabels) {
                recipe.dietLabels.forEach(label => categories.add(label));
            }
            if (recipe.healthLabels) {
                recipe.healthLabels.forEach(label => categories.add(label));
            }
        });
        return Array.from(categories);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading your saved recipes...</p>
            </div>
        );
    }

    return (
        <div className="saved-recipes-page">
            <div className="saved-recipes-header">
                <div className="header-left">
                    <h1><FaHeart /> Saved Recipes</h1>
                    <p className="recipe-count">
                        {savedRecipes.length} {savedRecipes.length === 1 ? 'recipe' : 'recipes'} saved
                    </p>
                </div>
                
                {selectedRecipes.length > 0 && (
                    <div className="header-actions">
                        <button 
                            onClick={handleUnsaveMultiple}
                            className="btn btn-danger"
                        >
                            <FaTrash /> Remove Selected ({selectedRecipes.length})
                        </button>
                    </div>
                )}
            </div>

            {/* Search and Filter Section */}
            <div className="controls-section">
                <div className="search-container">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search saved recipes..."
                        className="search-input"
                    />
                </div>

                <div className="filters-container">
                    <div className="filter-group">
                        <label><FaFilter /> Filter by:</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="form-control"
                        >
                            <option value="all">All Categories</option>
                            {getCategories().map((category, index) => (
                                <option key={index} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label><FaSort /> Sort by:</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="form-control"
                        >
                            <option value="recent">Recently Added</option>
                            <option value="name">Name (A-Z)</option>
                            <option value="time">Cooking Time</option>
                            <option value="calories">Calories</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Bulk Actions */}
            {savedRecipes.length > 0 && (
                <div className="bulk-actions">
                    <label className="select-all-checkbox">
                        <input
                            type="checkbox"
                            checked={selectedRecipes.length === filteredRecipes.length && filteredRecipes.length > 0}
                            onChange={handleSelectAll}
                        />
                        Select All
                    </label>
                    
                    <div className="bulk-buttons">
                        <button 
                            onClick={() => toast.info('Bulk meal planning coming soon!')}
                            className="btn btn-secondary btn-sm"
                        >
                            <FaCalendarAlt /> Add to Meal Plan
                        </button>
                        <button 
                            onClick={() => toast.info('Bulk shopping list coming soon!')}
                            className="btn btn-secondary btn-sm"
                        >
                            <FaShoppingCart /> Add to Shopping List
                        </button>
                    </div>
                </div>
            )}

            {/* Recipes Grid */}
            {filteredRecipes.length === 0 ? (
                <div className="empty-state">
                    {searchTerm || selectedCategory !== 'all' ? (
                        <>
                            <FaSearch className="empty-icon" />
                            <h3>No matching recipes found</h3>
                            <p>Try adjusting your search or filters</p>
                            <button 
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedCategory('all');
                                }}
                                className="btn btn-primary"
                            >
                                Clear Filters
                            </button>
                        </>
                    ) : (
                        <>
                            <FaHeart className="empty-icon" />
                            <h3>No saved recipes yet</h3>
                            <p>Start by searching for recipes and saving your favorites!</p>
                            <Link to="/search" className="btn btn-primary">
                                <FaSearch /> Explore Recipes
                            </Link>
                        </>
                    )}
                </div>
            ) : (
                <div className="recipes-grid">
                    {filteredRecipes.map((recipe) => (
                        <div key={recipe.recipeId} className="recipe-card">
                            <div className="recipe-card-header">
                                <label className="recipe-select-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={selectedRecipes.includes(recipe.recipeId)}
                                        onChange={() => handleSelectRecipe(recipe.recipeId)}
                                    />
                                </label>
                                <button
                                    onClick={() => handleUnsaveRecipe(recipe.recipeId, recipe.title)}
                                    className="unsave-btn"
                                    title="Remove from saved"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                            
                            <Link to={`/recipe/${recipe.recipeId}`} className="recipe-image-link">
                                <img 
                                    src={recipe.image} 
                                    alt={recipe.title} 
                                    className="recipe-image"
                                />
                            </Link>
                            
                            <div className="recipe-card-content">
                                <h3 className="recipe-title">
                                    <Link to={`/recipe/${recipe.recipeId}`}>
                                        {recipe.title}
                                    </Link>
                                </h3>
                                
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
                                
                                <div className="recipe-tags">
                                    {recipe.dietLabels?.slice(0, 2).map((label, index) => (
                                        <span key={index} className="diet-tag">
                                            {label}
                                        </span>
                                    ))}
                                    {recipe.healthLabels?.slice(0, 2).map((label, index) => (
                                        <span key={`health-${index}`} className="health-tag">
                                            {label}
                                        </span>
                                    ))}
                                </div>
                                
                                <div className="recipe-actions">
                                    <Link 
                                        to={`/recipe/${recipe.recipeId}`} 
                                        className="btn btn-primary btn-sm"
                                    >
                                        <FaEye /> View
                                    </Link>
                                    <button 
                                        onClick={() => addToMealPlan(recipe)}
                                        className="btn btn-secondary btn-sm"
                                    >
                                        <FaCalendarAlt /> Plan
                                    </button>
                                    <button 
                                        onClick={() => addToShoppingList(recipe)}
                                        className="btn btn-secondary btn-sm"
                                    >
                                        <FaShoppingCart /> List
                                    </button>
                                </div>
                                
                                <div className="saved-date">
                                    Saved on: {new Date(recipe.addedAt).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Stats Section */}
            {savedRecipes.length > 0 && (
                <div className="stats-section">
                    <h3>Your Saved Recipes Stats</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-value">{savedRecipes.length}</div>
                            <div className="stat-label">Total Recipes</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {Math.round(
                                    savedRecipes.reduce((sum, recipe) => sum + (recipe.totalTime || 0), 0) / savedRecipes.length
                                )} min
                            </div>
                            <div className="stat-label">Avg Cooking Time</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {Math.round(
                                    savedRecipes.reduce((sum, recipe) => sum + (recipe.calories || 0), 0) / savedRecipes.length
                                )}
                            </div>
                            <div className="stat-label">Avg Calories</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {new Set(savedRecipes.flatMap(r => r.dietLabels || [])).size}
                            </div>
                            <div className="stat-label">Diet Types</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedRecipes;