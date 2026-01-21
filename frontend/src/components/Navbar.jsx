import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    FaSearch, 
    FaCalendarAlt, 
    FaShoppingCart, 
    FaHeart, 
    FaSignOutAlt, 
    FaUser,
    FaHome,
    FaBars,
    FaTimes
} from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMobileMenuOpen(false);
    };

    const navLinks = [
        { path: '/', icon: <FaHome />, label: 'Home' },
        { path: '/search', icon: <FaSearch />, label: 'Search Recipes' },
        { path: '/meal-planner', icon: <FaCalendarAlt />, label: 'Meal Planner' },
        { path: '/shopping-list', icon: <FaShoppingCart />, label: 'Shopping List' },
        { path: '/saved', icon: <FaHeart />, label: 'Saved Recipes' },
        { path: '/profile', icon: <FaUser />, label: 'Profile' },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">
                {/* Logo/Brand */}
                <div className="navbar-brand">
                    <Link to="/" className="brand-link">
                        <span className="brand-icon">🍳</span>
                        <span className="brand-text">RecipeFinder</span>
                    </Link>
                </div>

                {/* Mobile Menu Toggle */}
                <button 
                    className="mobile-menu-toggle"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
                </button>

                {/* Navigation Menu */}
                <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
                    {user ? (
                        <>
                            {/* Navigation Links */}
                            <div className="nav-links">
                                {navLinks.map(link => (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        {link.icon}
                                        <span>{link.label}</span>
                                    </Link>
                                ))}
                            </div>

                            {/* User Info & Logout */}
                            <div className="user-section">
                                <div className="user-info">
                                    <FaUser className="user-icon" />
                                    <span className="username">{user.username}</span>
                                </div>
                                <button 
                                    onClick={handleLogout} 
                                    className="logout-btn"
                                >
                                    <FaSignOutAlt />
                                    <span>Logout</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="auth-links">
                            <Link to="/login" className="btn btn-outline">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-primary">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;