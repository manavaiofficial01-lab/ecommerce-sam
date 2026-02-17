import React, { useState } from 'react';
import { ShoppingBasket, Mail, Lock, ArrowRight, Sparkles, X, User } from 'lucide-react';
import { supabase } from '../supabase';
import './login.css';

// Crypto utility for simple hashing (SHA-256)
const hashPassword = async (password) => {
    const msgBuffer = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const toggleMode = () => {
        setIsSignUp(!isSignUp);
        setError(null);
        setEmail('');
        setPassword('');
        setFullName('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const hashedPassword = await hashPassword(password);

            if (isSignUp) {
                // Check if user exists
                const { data: existingUser } = await supabase
                    .from('users')
                    .select('email')
                    .eq('email', email)
                    .single();

                if (existingUser) {
                    throw new Error('User with this email already exists.');
                }

                // Insert new user
                const { data, error: insertError } = await supabase
                    .from('users')
                    .insert([
                        {
                            email,
                            password_hash: hashedPassword,
                            full_name: fullName,
                            created_at: new Date().toISOString(),
                            updated_at: new Date().toISOString()
                        }
                    ])
                    .select()
                    .single();

                if (insertError) throw insertError;

                console.log('Sign up successful:', data);
                // Auto login after sign up
                if (onLoginSuccess) onLoginSuccess(data);
                onClose();
            } else {
                // Login Flow
                const { data: user, error: fetchError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('email', email)
                    .single();

                if (fetchError || !user) {
                    throw new Error('Invalid email or password.');
                }

                if (user.password_hash !== hashedPassword) {
                    throw new Error('Invalid email or password.');
                }

                console.log('Login successful:', user);
                if (onLoginSuccess) onLoginSuccess(user);
                onClose();
            }
        } catch (err) {
            console.error('Auth error:', err);
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-modal-overlay">
            <div className="login-modal-backdrop" onClick={onClose}></div>

            <div className="login-background-decoration modal-decorations">
                <div className="decoration-circle decoration-1"></div>
                <div className="decoration-circle decoration-2"></div>
            </div>

            <div className="login-card modal-card">
                <button className="close-modal-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="login-header">
                    <div className="logo-wrapper">
                        <div className="logo-badge">
                            <Sparkles size={16} />
                        </div>
                        <div className="login-logo">
                            <ShoppingBasket className="logo-icon" size={36} strokeWidth={2} />
                            <span>ShopModern</span>
                        </div>
                    </div>
                    <h1>{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
                    <p>{isSignUp ? 'Join us to get started with your journey' : 'Sign in to explore amazing deals and curated products'}</p>
                </div>

                {error && (
                    <div className="error-message">
                        <span className="error-icon">⚠</span>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isSignUp && (
                        <div className="form-group slide-down">
                            <label>Full Name</label>
                            <div className="input-wrapper">
                                <User size={20} />
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required={isSignUp}
                                />
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>
                        <div className="input-wrapper">
                            <Mail size={20} />
                            <input
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-wrapper">
                            <Lock size={20} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {!isSignUp && (
                        <div className="login-options">
                            <label className="remember-me">
                                <input type="checkbox" />
                                <span>Remember me</span>
                            </label>
                            <a href="#" className="forgot-password">Forgot Password?</a>
                        </div>
                    )}

                    <button type="submit" className="btn-login" disabled={loading}>
                        {loading ? (
                            <span className="btn-loading">
                                <span className="spinner"></span>
                                {isSignUp ? 'Creating Account...' : 'Signing In...'}
                            </span>
                        ) : (
                            <span className="btn-content">
                                {isSignUp ? 'Create Account' : 'Sign In'}
                                <ArrowRight size={18} />
                            </span>
                        )}
                    </button>

                    <div className="login-footer">
                        <p>
                            {isSignUp ? "Already have an account? " : "Don't have an account? "}
                            <a href="#" onClick={(e) => { e.preventDefault(); toggleMode(); }}>
                                {isSignUp ? 'Sign In' : 'Create Account'}
                            </a>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginModal;
