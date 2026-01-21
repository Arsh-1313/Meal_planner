import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import FilterPanel from '../components/FilterPanel';
import { useAuth } from '../context/AuthContext';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';

const RecipeSearch = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        diet: '',
        health: '',
        mealType: '',
        time: '',
        calories: '',
        cuisineType: ''
    });
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [searchHistory, setSearchHistory] = useState([]);
    const { authToken } = useAuth();

    // Load search history from localStorage on component mount
    useEffect(() => {
        const savedHistory = localStorage.getItem('recipeSearchHistory');
        if (savedHistory) {
            setSearchHistory(JSON.parse(savedHistory));
        }
    }, []);

    // Save search to history
    const saveToHistory = (query, filters) => {
        const searchItem = {
            query,
            filters: { ...filters },
            timestamp: new Date().toISOString(),
            resultCount: recipes.length
        };

        const newHistory = [
            searchItem,
            ...searchHistory.filter(item => item.query !== query).slice(0, 9) // Keep last 10
        ];

        setSearchHistory(newHistory);
        localStorage.setItem('recipeSearchHistory', JSON.stringify(newHistory));
    };

    const searchRecipes = async (customQuery = null) => {
        const queryToSearch = customQuery || searchQuery;
        if (!queryToSearch.trim()) return;
        
        setLoading(true);
        try {
            // Remove empty filters
            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, value]) => value !== '')
            );
            
            const params = new URLSearchParams({
                query: queryToSearch,
                ...activeFilters
            }).toString();
            
            const response = await axios.get(`/api/recipes/search?${params}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            
            setRecipes(response.data.recipes);
            
            // Save to history if it's a new search
            if (!customQuery) {
                saveToHistory(queryToSearch, activeFilters);
            }
        } catch (error) {
            console.error('Search error:', error);
            if (error.response?.status === 401) {
                alert('Please login to search recipes');
            } else {
                alert('Failed to search recipes. Please try again.');
            }
        }
        setLoading(false);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        searchRecipes();
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        // Auto-search when filters change (optional)
        // if (searchQuery.trim()) {
        //     searchRecipes();
        // }
    };

    const handleQuickSearch = (query) => {
        setSearchQuery(query);
        setTimeout(() => {
            searchRecipes(query);
        }, 100);
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setRecipes([]);
    };

    const handleClearFilters = () => {
        setFilters({
            diet: '',
            health: '',
            mealType: '',
            time: '',
            calories: '',
            cuisineType: ''
        });
    };

    const handleHistorySearch = (historyItem) => {
        setSearchQuery(historyItem.query);
        setFilters(historyItem.filters);
        setTimeout(() => {
            searchRecipes(historyItem.query);
        }, 100);
    };

    const removeFromHistory = (index) => {
        const newHistory = searchHistory.filter((_, i) => i !== index);
        setSearchHistory(newHistory);
        localStorage.setItem('recipeSearchHistory', JSON.stringify(newHistory));
    };

    const popularSearches = [
        'chicken', 'pasta', 'salad', 'dessert', 'soup',
        'vegetarian', 'breakfast', 'quick', 'healthy', 'italian'
    ];

    return (
        <div className="recipe-search">
            <div className="search-header">
                <h1>Find Your Perfect Recipe 🍳</h1>
                <p className="search-subtitle">Search from thousands of recipes with advanced filters</p>
            </div>
            
            {/* Main Search Bar */}
            <div className="search-main-container">
                <form onSubmit={handleSearch} className="search-form">
                    <div className="search-input-group">
                        <div className="search-icon-container">
                            <FaSearch className="search-icon" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by ingredients, dish name, or cuisine..."
                            className="search-input"
                            autoFocus
                        />
                        {searchQuery && (
                            <button 
                                type="button"
                                onClick={handleClearSearch}
                                className="clear-search-btn"
                            >
                                <FaTimes />
                            </button>
                        )}
                        <button type="submit" className="search-btn">
                            Search
                        </button>
                    </div>
                    
                    <div className="search-actions">
                        <button 
                            type="button"
                            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                            className="filter-toggle-btn"
                        >
                            <FaFilter /> {showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
                        </button>
                        
                        {Object.values(filters).some(val => val !== '') && (
                            <button 
                                type="button"
                                onClick={handleClearFilters}
                                className="clear-filters-btn"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Advanced Filter Panel */}
            {showAdvancedFilters && (
                <div className="filter-panel-container">
                    <FilterPanel 
                        onFilterChange={handleFilterChange}
                        initialFilters={filters}
                    />
                </div>
            )}

            {/* Quick Search Suggestions */}
            {!searchQuery && recipes.length === 0 && (
                <div className="quick-search-section">
                    <h3>Popular Searches</h3>
                    <div className="quick-search-tags">
                        {popularSearches.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => handleQuickSearch(item)}
                                className="quick-search-tag"
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Search History */}
            {searchHistory.length > 0 && !searchQuery && (
                <div className="search-history-section">
                    <div className="history-header">
                        <h3>Recent Searches</h3>
                        {searchHistory.length > 0 && (
                            <button 
                                onClick={() => {
                                    setSearchHistory([]);
                                    localStorage.removeItem('recipeSearchHistory');
                                }}
                                className="clear-history-btn"
                            >
                                Clear All
                            </button>
                        )}
                    </div>
                    <div className="history-list">
                        {searchHistory.map((item, index) => (
                            <div key={index} className="history-item">
                                <div 
                                    className="history-content"
                                    onClick={() => handleHistorySearch(item)}
                                >
                                    <div className="history-query">
                                        <FaSearch className="history-icon" />
                                        <span>{item.query}</span>
                                    </div>
                                    <div className="history-meta">
                                        <span className="history-results">
                                            {item.resultCount} results
                                        </span>
                                        <span className="history-time">
                                            {new Date(item.timestamp).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => removeFromHistory(index)}
                                    className="remove-history-btn"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Results Section */}
            <div className="results-section">
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Searching for recipes...</p>
                    </div>
                ) : recipes.length > 0 ? (
                    <>
                        <div className="results-header">
                            <h2>
                                Found {recipes.length} recipe{recipes.length !== 1 ? 's' : ''} 
                                {searchQuery && ` for "${searchQuery}"`}
                            </h2>
                            <div className="active-filters-display">
                                {Object.entries(filters)
                                    .filter(([_, value]) => value !== '')
                                    .map(([key, value]) => (
                                        <span key={key} className="active-filter-badge">
                                            {key}: {value}
                                        </span>
                                    ))
                                }
                            </div>
                        </div>
                        
                        <div className="recipes-grid">
                            {recipes.map(recipe => (
                                <RecipeCard key={recipe.id} recipe={recipe} />
                            ))}
                        </div>
                    </>
                ) : searchQuery ? (
                    <div className="no-results">
                        <div className="no-results-icon">🔍</div>
                        <h3>No recipes found</h3>
                        <p>Try different keywords or adjust your filters</p>
                        <div className="no-results-suggestions">
                            <button 
                                onClick={handleClearFilters}
                                className="btn btn-secondary"
                            >
                                Clear All Filters
                            </button>
                            <button 
                                onClick={() => handleQuickSearch('chicken')}
                                className="btn btn-outline"
                            >
                                Try "chicken" recipes
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="welcome-message">
                        <div className="welcome-icon">👨‍🍳</div>
                        <h3>Start Your Culinary Journey</h3>
                        <p>Search for recipes by ingredients, dietary preferences, or cuisine type</p>
                        <div className="welcome-tips">
                            <div className="tip">
                                <strong>💡 Tip:</strong> Try searching for ingredients you have
                            </div>
                            <div className="tip">
                                <strong>🎯 Tip:</strong> Use filters to narrow down results
                            </div>
                            <div className="tip">
                                <strong>⭐ Tip:</strong> Save your favorite recipes for later
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecipeSearch;