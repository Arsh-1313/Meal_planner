import React, { useState } from 'react';
import { 
    FaFilter, 
    FaTimes, 
    FaClock, 
    FaFire, 
    FaLeaf,
    FaAppleAlt,
    FaDrumstickBite,
    FaFish,
    FaBreadSlice,
    FaCheese,
    FaWineBottle
} from 'react-icons/fa';

const FilterPanel = ({ onFilterChange, initialFilters = {} }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [filters, setFilters] = useState({
        diet: initialFilters.diet || '',
        health: initialFilters.health || '',
        mealType: initialFilters.mealType || '',
        time: initialFilters.time || '',
        calories: initialFilters.calories || '',
        cuisineType: initialFilters.cuisineType || ''
    });

    // Filter options
    const dietOptions = [
        { value: '', label: 'Any Diet', icon: null },
        { value: 'balanced', label: 'Balanced', icon: <FaAppleAlt /> },
        { value: 'high-protein', label: 'High Protein', icon: <FaDrumstickBite /> },
        { value: 'low-carb', label: 'Low Carb', icon: <FaBreadSlice /> },
        { value: 'low-fat', label: 'Low Fat', icon: <FaFire /> }
    ];

    const healthOptions = [
        { value: '', label: 'Any Health', icon: null },
        { value: 'vegan', label: 'Vegan', icon: <FaLeaf /> },
        { value: 'vegetarian', label: 'Vegetarian', icon: <FaLeaf /> },
        { value: 'sugar-conscious', label: 'Low Sugar', icon: <FaAppleAlt /> },
        { value: 'peanut-free', label: 'Peanut Free', icon: null },
        { value: 'tree-nut-free', label: 'Tree Nut Free', icon: null },
        { value: 'alcohol-free', label: 'Alcohol Free', icon: <FaWineBottle /> },
        { value: 'dairy-free', label: 'Dairy Free', icon: <FaCheese /> }
    ];

    const mealTypeOptions = [
        { value: '', label: 'Any Meal', icon: null },
        { value: 'breakfast', label: 'Breakfast', icon: null },
        { value: 'lunch', label: 'Lunch', icon: null },
        { value: 'dinner', label: 'Dinner', icon: null },
        { value: 'snack', label: 'Snack', icon: null }
    ];

    const timeOptions = [
        { value: '', label: 'Any Time', icon: null },
        { value: '30', label: '≤ 30 min', icon: <FaClock /> },
        { value: '60', label: '≤ 60 min', icon: <FaClock /> },
        { value: '90', label: '≤ 90 min', icon: <FaClock /> },
        { value: '120', label: '≤ 120 min', icon: <FaClock /> }
    ];

    const calorieOptions = [
        { value: '', label: 'Any Calories', icon: null },
        { value: '500', label: '≤ 500 cal', icon: <FaFire /> },
        { value: '1000', label: '≤ 1000 cal', icon: <FaFire /> },
        { value: '1500', label: '≤ 1500 cal', icon: <FaFire /> },
        { value: '2000', label: '≤ 2000 cal', icon: <FaFire /> }
    ];

    const cuisineOptions = [
        { value: '', label: 'Any Cuisine', icon: null },
        { value: 'american', label: 'American', icon: null },
        { value: 'asian', label: 'Asian', icon: null },
        { value: 'italian', label: 'Italian', icon: null },
        { value: 'mexican', label: 'Mexican', icon: null },
        { value: 'indian', label: 'Indian', icon: null },
        { value: 'mediterranean', label: 'Mediterranean', icon: null }
    ];

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const handleResetFilters = () => {
        const resetFilters = {
            diet: '',
            health: '',
            mealType: '',
            time: '',
            calories: '',
            cuisineType: ''
        };
        setFilters(resetFilters);
        onFilterChange(resetFilters);
    };

    const activeFilterCount = Object.values(filters).filter(value => value !== '').length;

    return (
        <div className={`filter-panel ${isExpanded ? 'expanded' : ''}`}>
            {/* Filter Header */}
            <div className="filter-header" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="header-left">
                    <FaFilter />
                    <span className="filter-title">Filters</span>
                    {activeFilterCount > 0 && (
                        <span className="active-count">{activeFilterCount} active</span>
                    )}
                </div>
                <div className="header-right">
                    {isExpanded ? <FaTimes /> : <FaFilter />}
                </div>
            </div>

            {/* Filter Content */}
            {isExpanded && (
                <div className="filter-content">
                    {/* Diet Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Diet</label>
                        <div className="filter-options">
                            {dietOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('diet', option.value)}
                                    className={`filter-option ${filters.diet === option.value ? 'active' : ''}`}
                                >
                                    {option.icon && <span className="option-icon">{option.icon}</span>}
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Health Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Health</label>
                        <div className="filter-options">
                            {healthOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('health', option.value)}
                                    className={`filter-option ${filters.health === option.value ? 'active' : ''}`}
                                >
                                    {option.icon && <span className="option-icon">{option.icon}</span>}
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Meal Type Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Meal Type</label>
                        <div className="filter-options">
                            {mealTypeOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('mealType', option.value)}
                                    className={`filter-option ${filters.mealType === option.value ? 'active' : ''}`}
                                >
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Time Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Max Time</label>
                        <div className="filter-options">
                            {timeOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('time', option.value)}
                                    className={`filter-option ${filters.time === option.value ? 'active' : ''}`}
                                >
                                    <span className="option-icon"><FaClock /></span>
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Calories Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Max Calories</label>
                        <div className="filter-options">
                            {calorieOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('calories', option.value)}
                                    className={`filter-option ${filters.calories === option.value ? 'active' : ''}`}
                                >
                                    <span className="option-icon"><FaFire /></span>
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cuisine Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Cuisine</label>
                        <div className="filter-options">
                            {cuisineOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFilterChange('cuisineType', option.value)}
                                    className={`filter-option ${filters.cuisineType === option.value ? 'active' : ''}`}
                                >
                                    <span className="option-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="filter-actions">
                        <button 
                            onClick={handleResetFilters}
                            className="btn btn-secondary"
                            disabled={activeFilterCount === 0}
                        >
                            Reset All Filters
                        </button>
                        <button 
                            onClick={() => setIsExpanded(false)}
                            className="btn btn-primary"
                        >
                            Apply Filters
                        </button>
                    </div>

                    {/* Active Filters Display */}
                    {activeFilterCount > 0 && (
                        <div className="active-filters">
                            <h4>Active Filters:</h4>
                            <div className="active-filter-tags">
                                {Object.entries(filters).map(([key, value]) => {
                                    if (!value) return null;
                                    
                                    let label = value;
                                    // Find label from options
                                    const allOptions = [
                                        ...dietOptions,
                                        ...healthOptions,
                                        ...mealTypeOptions,
                                        ...timeOptions,
                                        ...calorieOptions,
                                        ...cuisineOptions
                                    ];
                                    const option = allOptions.find(opt => opt.value === value);
                                    if (option) label = option.label;
                                    
                                    return (
                                        <span key={key} className="active-filter-tag">
                                            {label}
                                            <button 
                                                onClick={() => handleFilterChange(key, '')}
                                                className="remove-filter"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default FilterPanel;