import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
    ShoppingBasket,
    Search,
    User,
    ChevronDown,
    ShoppingCart,
    Star,
    Heart,
    Filter,
    ShoppingBag
} from 'lucide-react';
import { useCart } from './CartContext';
import productsData from '../products.json';
import './search.css';
import './home.css';
import Navbar from './Navbar';
import LoginModal from './LoginModal';
import { supabase } from '../supabase';

const SearchResults = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const query = searchParams.get('q') || '';
    const { getCartCount, addToCart } = useCart();
    const [searchTerm, setSearchTerm] = useState(query);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [displayProducts, setDisplayProducts] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoginOpen, setIsLoginOpen] = useState(false);

    // Filter States
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [priceRange, setPriceRange] = useState('All');
    const [minRating, setMinRating] = useState(0);
    const [sortBy, setSortBy] = useState('Featured');

    useEffect(() => {
        const storedUser = localStorage.getItem('shop_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        const initialResults = productsData.filter(product =>
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category?.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredProducts(initialResults);
    }, [query]);

    useEffect(() => {
        let results = [...filteredProducts];

        // Filter by Category
        if (selectedCategory !== 'All') {
            results = results.filter(p => p.category === selectedCategory);
        }

        // Filter by Brand
        if (selectedBrands.length > 0) {
            results = results.filter(p => selectedBrands.includes(p.brand));
        }

        // Filter by Price
        if (priceRange !== 'All') {
            if (priceRange === 'Under 10000') results = results.filter(p => p.price < 10000);
            else if (priceRange === '10000-50000') results = results.filter(p => p.price >= 10000 && p.price <= 50000);
            else if (priceRange === '50000-100000') results = results.filter(p => p.price >= 50000 && p.price <= 100000);
            else if (priceRange === 'Above 100000') results = results.filter(p => p.price > 100000);
        }

        // Filter by Rating
        if (minRating > 0) {
            results = results.filter(p => p.rating >= minRating);
        }

        // Sorting
        if (sortBy === 'Price: Low to High') results.sort((a, b) => a.price - b.price);
        else if (sortBy === 'Price: High to Low') results.sort((a, b) => b.price - a.price);
        else if (sortBy === 'Avg. Customer Review') results.sort((a, b) => b.rating - a.rating);

        setDisplayProducts(results);
    }, [filteredProducts, selectedBrands, selectedCategory, priceRange, minRating, sortBy]);

    const handleBrandToggle = (brand) => {
        setSelectedBrands(prev =>
            prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
        );
    };

    const handleSignOut = async (e) => {
        if (e) e.preventDefault();
        localStorage.removeItem('shop_user');
        await supabase.auth.signOut();
        setUser(null);
        navigate('/');
    };

    const handleLoginSuccess = (userData) => {
        setUser(userData);
        localStorage.setItem('shop_user', JSON.stringify(userData));
        setIsLoginOpen(false);
    };

    return (
        <div className="search-results-page">
            <Navbar
                user={user}
                onOpenLogin={() => setIsLoginOpen(true)}
                onSignOut={handleSignOut}
            />

            <div className="search-results-container">
                {/* Sidebar */}
                <aside className="search-sidebar">
                    <div className="filter-section">
                        <h4 className="filter-title">Department</h4>
                        <ul className="filter-list">
                            {['All', 'Electronics', 'Laptops', 'Accessories', 'Fashion'].map(cat => (
                                <li
                                    key={cat}
                                    className={`filter-item ${selectedCategory === cat ? 'active' : ''}`}
                                    onClick={() => setSelectedCategory(cat)}
                                >
                                    {cat}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="filter-section">
                        <h4 className="filter-title">Customer Review</h4>
                        {[4, 3, 2].map(rating => (
                            <div
                                key={rating}
                                className={`stars-filter ${minRating === rating ? 'active' : ''}`}
                                onClick={() => setMinRating(rating)}
                                style={{ cursor: 'pointer', fontWeight: minRating === rating ? '700' : 'normal' }}
                            >
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={14}
                                        fill={i < rating ? "#febd69" : "none"}
                                        stroke="#febd69"
                                    />
                                ))}
                                <span>& Up</span>
                            </div>
                        ))}
                    </div>

                    <div className="filter-section">
                        <h4 className="filter-title">Brand</h4>
                        {['Apple', 'Sony', 'Dell', 'Logitech', 'Canon', 'Nike', 'Ray-Ban', 'Rolex', 'HP'].map(brand => (
                            <label key={brand} className="checkbox-label" style={{ cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={selectedBrands.includes(brand)}
                                    onChange={() => handleBrandToggle(brand)}
                                /> {brand}
                            </label>
                        ))}
                    </div>

                    <div className="filter-section">
                        <h4 className="filter-title">Price</h4>
                        <ul className="filter-list">
                            <li className={`filter-item ${priceRange === 'Under 10000' ? 'active' : ''}`} onClick={() => setPriceRange('Under 10000')}>Under ₹10,000</li>
                            <li className={`filter-item ${priceRange === '10000-50000' ? 'active' : ''}`} onClick={() => setPriceRange('10000-50000')}>₹10,000 - ₹50,000</li>
                            <li className={`filter-item ${priceRange === '50000-100000' ? 'active' : ''}`} onClick={() => setPriceRange('50000-100000')}>₹50,000 - ₹1,00,000</li>
                            <li className={`filter-item ${priceRange === 'Above 100000' ? 'active' : ''}`} onClick={() => setPriceRange('Above 100000')}>₹1,00,000 & Above</li>
                            <li className="filter-item" onClick={() => setPriceRange('All')} style={{ color: '#be123c', fontSize: '0.8rem', marginTop: '10px' }}>Clear Price Filter</li>
                        </ul>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="search-main-content">
                    <div className="results-header">
                        <div className="results-info">
                            Showing <span style={{ fontWeight: '700' }}>{displayProducts.length}</span> results for <span className="search-term">"{query}"</span>
                        </div>
                        <div className="sort-container">
                            <span>Sort by:</span>
                            <select
                                className="sort-select"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option>Featured</option>
                                <option>Price: Low to High</option>
                                <option>Price: High to Low</option>
                                <option>Avg. Customer Review</option>
                            </select>
                        </div>
                    </div>

                    <div className="results-grid">
                        {displayProducts.map(product => {
                            const priceString = product.price.toLocaleString('en-IN');
                            const [whole, decimal] = priceString.split('.');

                            return (
                                <div key={product.id} className="search-product-card">
                                    {product.badge && (
                                        <div className={product.badge.includes('%') ? 'product-discount-badge' : 'product-best-seller-badge'}>
                                            {product.badge}
                                        </div>
                                    )}
                                    <div className="product-image-box">
                                        <img src={product.image} alt={product.name} />
                                    </div>
                                    <h3 className="search-product-name">{product.name}</h3>

                                    <div className="search-product-rating">
                                        <div className="rating-stars">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    size={14}
                                                    fill={i < Math.floor(product.rating) ? "#febd69" : "none"}
                                                    stroke="#febd69"
                                                />
                                            ))}
                                        </div>
                                        <a href="#" className="rating-count-link">({product.reviews})</a>
                                    </div>

                                    <div className="search-product-price">
                                        <div className="price-row">
                                            <span className="price-currency">₹</span>
                                            <span className="price-whole">{whole}</span>
                                            {decimal && <span className="price-decimal">{decimal}</span>}
                                        </div>
                                        {product.oldPrice && (
                                            <span className="old-price-line">₹{product.oldPrice.toLocaleString('en-IN')}</span>
                                        )}
                                    </div>

                                    <div className="prime-tag">
                                        <span className="prime-logo">prime</span>
                                        <span className="delivery-text">FREE delivery </span>
                                        <span style={{ fontWeight: '700', fontSize: '0.8rem' }}>Tomorrow</span>
                                    </div>

                                    <button
                                        className="btn-primary"
                                        onClick={() => addToCart(product)}
                                        style={{ marginTop: '15px', padding: '8px', fontSize: '0.85rem', background: '#ffd814', color: '#0f1111', border: '1px solid #fcd200', borderRadius: '100px' }}
                                    >
                                        Add to cart
                                    </button>
                                </div>
                            );
                        })}

                        {filteredProducts.length === 0 && (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px 0' }}>
                                <Search size={64} color="#e2e8f0" style={{ marginBottom: '20px' }} />
                                <h3>No results for "{query}"</h3>
                                <p>Try checking your spelling or use more general terms</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
            {isLoginOpen && (
                <LoginModal
                    onClose={() => setIsLoginOpen(false)}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}
        </div>
    );
};

export default SearchResults;
