import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useRecipes from '../hooks/useRecipes';
import { 
    FaSearch, 
    FaCalendarAlt, 
    FaShoppingCart, 
    FaHeart, 
    FaUtensils,
    FaFire,
    FaClock,
    FaLeaf
} from 'react-icons/fa';

const Home = () => {
    const { user } = useAuth();
    const { searchRecipes, recipes = [], loading } = useRecipes();
    const [popularRecipes, setPopularRecipes] = useState([]);

    useEffect(() => {
        searchRecipes('chicken');
    }, []);

    useEffect(() => {
        if (recipes?.length > 0) {
            setPopularRecipes(recipes.slice(0, 3));
        }
    }, [recipes]);

    const quickSearches = [
        { query: 'chicken', label: 'Chicken Recipes', icon: <FaUtensils /> },
        { query: 'pasta', label: 'Pasta Dishes', icon: <FaUtensils /> },
        { query: 'salad', label: 'Healthy Salads', icon: <FaLeaf /> },
        { query: 'dessert', label: 'Desserts', icon: <FaFire /> },
        { query: 'quick', label: 'Quick Meals', icon: <FaClock /> },
        { query: 'vegetarian', label: 'Vegetarian', icon: <FaLeaf /> },
    ];

    const features = [
        {
            icon: <FaSearch />,
            title: 'Search Recipes',
            description: 'Find recipes by ingredients, dietary needs, or cuisine type',
            link: '/search',
            color: '#667eea'
        },
        {
            icon: <FaCalendarAlt />,
            title: 'Meal Planner',
            description: 'Plan your meals for the week with our interactive calendar',
            link: '/meal-planner',
            color: '#764ba2'
        },
        {
            icon: <FaShoppingCart />,
            title: 'Shopping List',
            description: 'Generate and manage your grocery shopping list',
            link: '/shopping-list',
            color: '#f093fb'
        },
        {
            icon: <FaHeart />,
            title: 'Save Favorites',
            description: 'Save your favorite recipes for quick access',
            link: '/saved',
            color: '#f5576c'
        }
    ];

    const handleQuickSearch = (query) => {
        searchRecipes(query);
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">
                        Welcome back, {user?.username || 'Food Lover'}! 👋
                    </h1>
                    <p className="hero-subtitle">
                        Discover delicious recipes, plan your meals, and simplify cooking
                    </p>
                    
                    <div className="hero-stats">
                        <div className="stat-card">
                            <FaUtensils className="stat-icon" />
                            <div className="stat-info">
                                <h3>10,000+</h3>
                                <p>Recipes Available</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <FaLeaf className="stat-icon" />
                            <div className="stat-info">
                                <h3>50+</h3>
                                <p>Dietary Filters</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <FaClock className="stat-icon" />
                            <div className="stat-info">
                                <h3>30 min</h3>
                                <p>Avg Cooking Time</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Search Section */}
            <section className="quick-search-section">
                <h2 className="section-title">Quick Search</h2>
                <div className="quick-search-grid">
                    {quickSearches.map((item, index) => (
                        <button
                            key={index}
                            className="quick-search-card"
                            onClick={() => handleQuickSearch(item.query)}
                        >
                            <div className="quick-search-icon">{item.icon}</div>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <h2 className="section-title">What You Can Do</h2>
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <Link 
                            key={index} 
                            to={feature.link} 
                            className="feature-card"
                            style={{ '--card-color': feature.color }}
                        >
                            <div className="feature-icon-wrapper">
                                {feature.icon}
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                            <div className="feature-link">
                                Get Started →
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Popular Recipes Section */}
            {popularRecipes.length > 0 && (
                <section className="popular-recipes-section">
                    <h2 className="section-title">Popular Recipes</h2>
                    <div className="recipes-grid">
                        {popularRecipes.map(recipe => (
                            <div key={recipe.id} className="recipe-card">
                                <img 
                                    src={recipe.image} 
                                    alt={recipe.title} 
                                    className="recipe-image"
                                />
                                <div className="recipe-info">
                                    <h3 className="recipe-title">{recipe.title}</h3>
                                    <div className="recipe-meta">
                                        <span className="recipe-time">
                                            <FaClock /> {recipe.totalTime || 30} min
                                        </span>
                                        <span className="recipe-calories">
                                            <FaFire /> {Math.round(recipe.calories)} cal
                                        </span>
                                    </div>
                                    <div className="recipe-tags">
                                        {recipe.dietLabels?.slice(0, 2).map((label, idx) => (
                                            <span key={idx} className="recipe-tag">
                                                {label}
                                            </span>
                                        ))}
                                    </div>
                                    <Link 
                                        to={`/recipe/${recipe.id}`} 
                                        className="btn btn-primary btn-sm"
                                    >
                                        View Recipe
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Dietary Preferences Section */}
            {user?.dietaryRestrictions && user.dietaryRestrictions.length > 0 && (
                <section className="dietary-section">
                    <h2 className="section-title">Your Dietary Preferences</h2>
                    <div className="dietary-tags">
                        {user.dietaryRestrictions.map((restriction, index) => (
                            <span key={index} className="dietary-tag">
                                {restriction}
                            </span>
                        ))}
                    </div>
                    <p className="dietary-note">
                        Recipes will be filtered according to your preferences. 
                        <Link to="/profile"> Update preferences</Link>
                    </p>
                </section>
            )}

            {/* Quick Actions */}
            <section className="quick-actions-section">
                <h2 className="section-title">Quick Actions</h2>
                <div className="action-buttons">
                    <Link to="/meal-planner" className="btn btn-primary btn-lg">
                        <FaCalendarAlt /> Plan This Week's Meals
                    </Link>
                    <Link to="/shopping-list" className="btn btn-secondary btn-lg">
                        <FaShoppingCart /> View Shopping List
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;