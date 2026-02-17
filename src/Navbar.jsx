import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShoppingBasket,
    Search,
    LogOut,
    ShoppingCart
} from 'lucide-react';
import { supabase } from '../supabase';
import { useCart } from './CartContext';

const Navbar = ({ onOpenLogin, user, onSignOut }) => {
    const navigate = useNavigate();
    const { getCartCount } = useCart();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <header className="header">
            <div onClick={() => navigate('/')} className="logo-container" style={{ cursor: 'pointer' }}>
                <ShoppingBasket className="logo-icon" size={32} strokeWidth={2.5} />
                <span>Ecommerce</span>
            </div>

            <form className="search-container" onSubmit={handleSearchSubmit}>
                <select className="category-dropdown">
                    <option>All</option>
                </select>
                <input
                    type="text"
                    placeholder="Search for products, brands and more..."
                    className="search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-button">
                    <Search size={20} />
                </button>
            </form>

            <div className="header-actions">
                <div className="action-item" onClick={() => navigate('/tracking')} style={{ cursor: 'pointer' }}>
                    <span className="action-label">RETURNS</span>
                    <span className="action-value">& Orders</span>
                </div>
                {user ? (
                    <div className="action-item" style={{ cursor: 'pointer' }} onClick={onSignOut}>
                        <span className="action-label">Hello, {user.full_name || user.email?.split('@')[0] || 'User'}</span>
                        <div className="action-value">
                            <LogOut size={20} />
                            <span>Sign Out</span>
                        </div>
                    </div>
                ) : (
                    <div
                        className="action-item"
                        style={{ cursor: 'pointer' }}
                        onClick={onOpenLogin}
                    >
                        <span className="action-label">Hello, Sign In</span>
                        <div className="action-value">
                            <span>Account & Lists</span>
                        </div>
                    </div>
                )}
                <div className="cart-button" onClick={() => navigate('/cart')} style={{ cursor: 'pointer' }}>
                    <ShoppingCart size={24} />
                    <span>Cart</span>
                    <span className="cart-count">{getCartCount()}</span>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
