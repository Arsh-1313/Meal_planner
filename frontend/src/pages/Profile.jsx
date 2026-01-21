import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { 
    FaUser, 
    FaEnvelope, 
    FaCalendar, 
    FaLeaf, 
    FaEdit, 
    FaSave, 
    FaTimes,
    FaHeart,
    FaUtensils,
    FaHistory,
    FaCog
} from 'react-icons/fa';

const Profile = () => {
    const { user, updateDietaryRestrictions } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        dietaryRestrictions: []
    });
    const [stats, setStats] = useState({
        savedRecipes: 0,
        mealPlans: 0,
        shoppingLists: 0
    });

    // Dietary restriction options
    const dietaryOptions = [
        { value: 'vegan', label: 'Vegan' },
        { value: 'vegetarian', label: 'Vegetarian' },
        { value: 'gluten-free', label: 'Gluten Free' },
        { value: 'dairy-free', label: 'Dairy Free' },
        { value: 'nut-free', label: 'Nut Free' },
        { value: 'low-carb', label: 'Low Carb' },
        { value: 'low-fat', label: 'Low Fat' },
        { value: 'low-sodium', label: 'Low Sodium' },
        { value: 'sugar-conscious', label: 'Sugar Conscious' },
        { value: 'pescatarian', label: 'Pescatarian' },
        { value: 'keto', label: 'Keto' },
        { value: 'paleo', label: 'Paleo' }
    ];

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                dietaryRestrictions: user.dietaryRestrictions || []
            });
            fetchUserStats();
        }
    }, [user]);

    const fetchUserStats = async () => {
        try {
            // Fetch saved recipes count
            const savedResponse = await userAPI.getSavedRecipes();
            const savedCount = savedResponse.data.savedRecipes?.length || 0;
            
            // You would fetch other stats from your API
            setStats({
                savedRecipes: savedCount,
                mealPlans: 0, // Add actual API call
                shoppingLists: 0 // Add actual API call
            });
        } catch (error) {
            console.error('Error fetching user stats:', error);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleDietaryToggle = (restriction) => {
        setFormData(prev => {
            const isSelected = prev.dietaryRestrictions.includes(restriction);
            return {
                ...prev,
                dietaryRestrictions: isSelected
                    ? prev.dietaryRestrictions.filter(r => r !== restriction)
                    : [...prev.dietaryRestrictions, restriction]
            };
        });
    };

    const handleSaveProfile = async () => {
        try {
            // Update dietary restrictions
            const result = await updateDietaryRestrictions(formData.dietaryRestrictions);
            
            if (result.success) {
                toast.success('Profile updated successfully!');
                setIsEditing(false);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error('Failed to update profile');
            console.error('Update error:', error);
        }
    };

    const handleCancelEdit = () => {
        setFormData({
            username: user?.username || '',
            dietaryRestrictions: user?.dietaryRestrictions || []
        });
        setIsEditing(false);
    };

    if (!user) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="profile-page">
            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    <FaUser className="avatar-icon" />
                </div>
                <div className="profile-info">
                    <h1>{user.username}</h1>
                    <p className="profile-email">
                        <FaEnvelope /> {user.email}
                    </p>
                    <p className="profile-joined">
                        <FaCalendar /> Joined {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                </div>
                <div className="profile-actions">
                    {isEditing ? (
                        <>
                            <button onClick={handleSaveProfile} className="btn btn-primary">
                                <FaSave /> Save Changes
                            </button>
                            <button onClick={handleCancelEdit} className="btn btn-secondary">
                                <FaTimes /> Cancel
                            </button>
                        </>
                    ) : (
                        <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                            <FaEdit /> Edit Profile
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Section */}
            <div className="profile-stats">
                <div className="stat-card">
                    <div className="stat-icon">
                        <FaHeart />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.savedRecipes}</h3>
                        <p>Saved Recipes</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <FaUtensils />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.mealPlans}</h3>
                        <p>Meal Plans</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <FaHistory />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.shoppingLists}</h3>
                        <p>Shopping Lists</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <FaLeaf />
                    </div>
                    <div className="stat-content">
                        <h3>{user.dietaryRestrictions?.length || 0}</h3>
                        <p>Dietary Preferences</p>
                    </div>
                </div>
            </div>

            {/* Dietary Preferences Section */}
            <div className="dietary-section">
                <div className="section-header">
                    <h2><FaLeaf /> Dietary Preferences</h2>
                    {isEditing ? (
                        <p className="section-subtitle">Select your dietary restrictions</p>
                    ) : (
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="btn btn-sm btn-outline"
                        >
                            <FaEdit /> Edit
                        </button>
                    )}
                </div>

                <div className="dietary-options">
                    {dietaryOptions.map(option => {
                        const isSelected = formData.dietaryRestrictions.includes(option.value);
                        return (
                            <button
                                key={option.value}
                                onClick={() => isEditing && handleDietaryToggle(option.value)}
                                className={`dietary-option ${isSelected ? 'selected' : ''} ${!isEditing ? 'disabled' : ''}`}
                                disabled={!isEditing}
                            >
                                <span className="option-checkbox">
                                    {isSelected && '✓'}
                                </span>
                                <span className="option-label">{option.label}</span>
                            </button>
                        );
                    })}
                </div>

                {!isEditing && user.dietaryRestrictions?.length > 0 && (
                    <div className="current-preferences">
                        <h4>Your Current Preferences:</h4>
                        <div className="preferences-tags">
                            {user.dietaryRestrictions.map((restriction, index) => {
                                const option = dietaryOptions.find(opt => opt.value === restriction);
                                return (
                                    <span key={index} className="preference-tag">
                                        {option ? option.label : restriction}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Account Settings Section */}
            <div className="account-section">
                <h2><FaCog /> Account Settings</h2>
                <div className="settings-grid">
                    <div className="setting-item">
                        <h4>Email Notifications</h4>
                        <p>Receive updates about new features and recipes</p>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>
                    <div className="setting-item">
                        <h4>Meal Plan Reminders</h4>
                        <p>Get reminded about your weekly meal plans</p>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>
                    <div className="setting-item">
                        <h4>Recipe Recommendations</h4>
                        <p>Get personalized recipe suggestions</p>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>
            </div>

            {/* Recent Activity Section */}
            <div className="activity-section">
                <h2>Recent Activity</h2>
                <div className="activity-list">
                    <div className="activity-item">
                        <div className="activity-icon">
                            <FaHeart />
                        </div>
                        <div className="activity-content">
                            <p>You saved a new recipe: <strong>Chicken Alfredo Pasta</strong></p>
                            <span className="activity-time">2 hours ago</span>
                        </div>
                    </div>
                    <div className="activity-item">
                        <div className="activity-icon">
                            <FaUtensils />
                        </div>
                        <div className="activity-content">
                            <p>Created a new meal plan for this week</p>
                            <span className="activity-time">1 day ago</span>
                        </div>
                    </div>
                    <div className="activity-item">
                        <div className="activity-icon">
                            <FaLeaf />
                        </div>
                        <div className="activity-content">
                            <p>Updated your dietary preferences</p>
                            <span className="activity-time">3 days ago</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;