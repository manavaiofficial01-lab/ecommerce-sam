import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginModal from './LoginModal';
import {
    ShoppingBasket,
    Search,
    User,
    ChevronDown,
    ShoppingCart,
    Star,
    Share2,
    Instagram,
    Globe,
    ArrowRight,
    Aperture,
    LogOut
} from 'lucide-react';
import './home.css';
import productsData from '../products.json';
import { supabase } from '../supabase';
import { useCart } from './CartContext';
import Navbar from './Navbar';

const Home = () => {
    const [user, setUser] = useState(null);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const navigate = useNavigate();
    const { getCartCount, addToCart } = useCart();

    useEffect(() => {
        // Check for custom user in localStorage first
        const storedUser = localStorage.getItem('shop_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) setUser(session.user);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleSignOut = async (e) => {
        if (e) e.preventDefault();
        // Clear local storage for custom auth
        localStorage.removeItem('shop_user');
        await supabase.auth.signOut();
        setUser(null);
        navigate('/'); // Stay on home
    };

    const handleLoginSuccess = (userData) => {
        setUser(userData);
        localStorage.setItem('shop_user', JSON.stringify(userData));
        setIsLoginOpen(false);
    };

    return (
        <div className="home-container">
            <Navbar
                user={user}
                onOpenLogin={() => setIsLoginOpen(true)}
                onSignOut={handleSignOut}
            />

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-box">
                    <div className="hero-content">
                        <span className="hero-badge">New Arrivals</span>
                        <h1 className="hero-title">Elevate Your Work From Home</h1>
                        <p className="hero-desc">
                            Up to 40% off on premium electronics and office essentials.
                            Limited time offer.
                        </p>
                        <div className="hero-btns">
                            <button className="btn-primary">Shop Electronics</button>
                            <button className="btn-glass">Explore More</button>
                        </div>
                    </div>
                    <div className="hero-image-overlay"></div>
                    <img
                        src="/banner.jpg"
                        alt="Hero"
                        className="hero-img"
                    />
                </div>
            </section>

            {/* Shop by Category */}
            <section className="section">
                <div className="section-header">
                    <h2 className="section-title">Shop by Category</h2>
                </div>
                <div className="category-grid">
                    <CategoryCard
                        name="Fashion"
                        image="/fashion.jpg"
                        tagline="Starting at ₹1,500"
                        onClick={() => navigate('/search?q=Fashion')}
                    />
                    <CategoryCard
                        name="Home & Kitchen"
                        image="/home-kitchen.jpg"
                        tagline="Essentials for you"
                        onClick={() => navigate('/search?q=Home')}
                    />
                    <CategoryCard
                        name="Electronics"
                        image="/electronics.jpg"
                        tagline="Best tech deals"
                        onClick={() => navigate('/search?q=Electronics')}
                    />
                    <CategoryCard
                        name="Beauty"
                        image="/beauty.jpg"
                        tagline="Glow naturally"
                        onClick={() => navigate('/search?q=Beauty')}
                    />
                </div>
            </section>

            {/* Top Deals */}
            <section className="section">
                <div className="section-header">
                    <h2 className="section-title">Top Deals of the Day</h2>
                    <a href="/deals" className="view-all">View All <ArrowRight size={16} /></a>
                </div>
                <div className="product-grid">
                    {productsData.map(product => (
                        <ProductCard
                            key={product.id}
                            name={product.name}
                            price={product.price}
                            oldPrice={product.oldPrice}
                            rating={product.rating}
                            reviews={product.reviews}
                            image={product.image}
                            badge={product.badge}
                            onAddToCart={() => addToCart(product)}
                        />
                    ))}
                </div>
            </section>


            {/* Footer */}
            <footer className="footer">
                <div className="footer-top">
                    <div className="footer-brand">
                        <div className="footer-brand">
                            <ShoppingBasket className="logo-icon" size={32} />
                            <span>Ecommerce</span>
                        </div>
                        <p>Redefining your online shopping experience with quality products and lightning-fast delivery.</p>
                        <div className="social-links">
                            <a href="#" className="social-icon"><Share2 size={20} /></a>
                            <a href="#" className="social-icon"><Aperture size={20} /></a>
                            <a href="#" className="social-icon"><Globe size={20} /></a>
                        </div>
                    </div>

                    <div>
                        <h4 className="footer-heading">Shop</h4>
                        <ul className="footer-links">
                            <li><a href="#">Best Sellers</a></li>
                            <li><a href="#">New Arrivals</a></li>
                            <li><a href="#">Weekly Deals</a></li>
                            <li><a href="#">Gift Cards</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="footer-heading">Company</h4>
                        <ul className="footer-links">
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Careers</a></li>
                            <li><a href="#">Affiliate Program</a></li>
                            <li><a href="#">Terms of Service</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="footer-heading">Support</h4>
                        <ul className="footer-links">
                            <li><a href="#">Help Center</a></li>
                            <li><a href="#">Track Order</a></li>
                            <li><a href="#">Returns & Refunds</a></li>
                            <li><a href="#">Contact Us</a></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>© 2024 Ecommerce Inc. All rights reserved.</p>
                    <div className="footer-legal">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Cookie Policy</a>
                        <a href="#">Security</a>
                    </div>
                </div>
            </footer>

            <LoginModal
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
                onLoginSuccess={handleLoginSuccess}
            />
        </div >
    );
};

const CategoryCard = ({ name, image, tagline, onClick }) => (
    <div className="category-card" onClick={onClick} style={{ cursor: 'pointer' }}>
        <img src={image} alt={name} />
        <div className="category-overlay">
            <h3 className="category-name">{name}</h3>
            <p className="category-tagline">{tagline}</p>
        </div>
    </div>
);

const ProductCard = ({ name, price, oldPrice, rating, reviews, image, badge, onAddToCart }) => (
    <div className="product-card">
        {badge && <span className="product-badge">{badge}</span>}
        <div className="product-img-wrapper">
            <img src={image} alt={name} />
            <button className="add-to-cart-btn" onClick={onAddToCart}>
                <ShoppingCart size={20} />
            </button>
        </div>
        <div className="product-rating">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    size={14}
                    fill={i < Math.floor(rating) ? "var(--primary)" : "none"}
                    stroke={i < Math.floor(rating) ? "var(--primary)" : "#ccc"}
                />
            ))}
            <span className="rating-count">({reviews})</span>
        </div>
        <h3 className="product-name">{name}</h3>
        <div className="product-price">
            <span className="current-price">₹{price.toLocaleString('en-IN')}</span>
            {oldPrice && <span className="old-price">₹{oldPrice.toLocaleString('en-IN')}</span>}
        </div>
    </div>
);

export default Home;
