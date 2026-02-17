import React, { useState } from 'react';
import { useCart } from './CartContext';
import {
    ShoppingBasket,
    Trash2,
    Minus,
    Plus,
    ArrowLeft,
    CreditCard,
    Send,
    MapPin,
    Phone,
    User as UserIcon,
    ShoppingBag,
    CheckCircle2,
    Truck,
    Hash
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './cart.css';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [formData, setFormData] = useState({
        shipping_address: '',
        pincode: '',
        phone_number: '',
        username: JSON.parse(localStorage.getItem('shop_user'))?.full_name || ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitOrder = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return;

        setLoading(true);
        try {
            const orderData = {
                items: cart,
                total_amount: getCartTotal(),
                shipping_address: formData.shipping_address,
                pincode: formData.pincode,
                phone_number: formData.phone_number,
                username: formData.username,
                status: 'pending'
            };

            const { data, error } = await supabase
                .from('orders')
                .insert([orderData])
                .select();

            if (error) throw error;

            setOrderSuccess(true);
            clearCart();
            setTimeout(() => navigate('/'), 4000);
        } catch (err) {
            alert('Failed to place order: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="cart-page-wrapper">
                <div className="order-success-card">
                    <div className="success-icon-wrapper">
                        <CheckCircle2 size={40} />
                    </div>
                    <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#1e293b', marginBottom: '16px' }}>
                        Order Confirmed!
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '32px', lineHeight: '1.6' }}>
                        Thank you for your purchase. We've received your order and we'll start processing it right away.
                    </p>
                    <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '16px', marginBottom: '32px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#1e293b', fontWeight: '600' }}>
                            <Truck size={20} color="#be123c" />
                            Estimated Delivery: 3-5 Business Days
                        </div>
                    </div>
                    <button onClick={() => navigate('/')} className="btn-place-order">
                        Return to Shop <ArrowLeft size={18} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page-wrapper">
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px' }}>
                    <div onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                        <div style={{ width: '48px', height: '48px', background: '#be123c', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <ShoppingBag size={28} />
                        </div>
                        <span style={{ fontSize: '1.75rem', fontWeight: '900', color: '#1e293b', letterSpacing: '-1px' }}>Ecommerce</span>
                    </div>
                    <button onClick={() => navigate('/')} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '12px 24px', borderRadius: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s' }}>
                        <ArrowLeft size={18} /> Continue Shopping
                    </button>
                </header>

                <div className="cart-main">
                    <div className="cart-items-section">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#1e293b', margin: 0 }}>My Cart</h1>
                            <span style={{ padding: '6px 16px', background: '#e2e8f0', borderRadius: '50px', fontWeight: '700', fontSize: '0.875rem' }}>
                                {cart.length} {cart.length === 1 ? 'Item' : 'Items'}
                            </span>
                        </div>

                        {cart.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '100px 40px', background: 'white', borderRadius: '32px', marginTop: '24px' }}>
                                <div style={{ width: '100px', height: '100px', background: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', color: '#94a3b8' }}>
                                    <ShoppingBag size={48} />
                                </div>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b' }}>Your cart is empty</h2>
                                <p style={{ color: '#64748b', marginBottom: '32px' }}>Looks like you haven't added anything to your cart yet.</p>
                                <button onClick={() => navigate('/')} className="btn-place-order" style={{ maxWidth: '240px', margin: '0 auto' }}>
                                    Start Shopping
                                </button>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="cart-item-card">
                                    <img src={item.image} alt={item.name} className="cart-item-image" />
                                    <div className="cart-item-info">
                                        <div>
                                            <h3 className="cart-item-name">{item.name}</h3>
                                            <p className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</p>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                            <div className="quantity-controls">
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="qty-btn">
                                                    <Minus size={18} />
                                                </button>
                                                <span className="qty-value">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="qty-btn">
                                                    <Plus size={18} />
                                                </button>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b', alignSelf: 'flex-start' }}>
                                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div className="checkout-sidebar">
                            <h2 className="checkout-title">
                                <CreditCard size={28} color="#be123c" />
                                Checkout
                            </h2>

                            <form onSubmit={handleSubmitOrder} className="checkout-form">
                                <div className="form-group">
                                    <label>Recipient Name</label>
                                    <div className="input-container">
                                        <UserIcon size={20} className="input-icon" />
                                        <input
                                            type="text"
                                            name="username"
                                            required
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            placeholder="Full Name"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Shipping Address</label>
                                    <div className="input-container">
                                        <MapPin size={20} className="input-icon" style={{ top: '24px' }} />
                                        <textarea
                                            name="shipping_address"
                                            required
                                            rows="3"
                                            value={formData.shipping_address}
                                            onChange={handleInputChange}
                                            placeholder="Full Street Address, Apartment, etc."
                                            style={{ resize: 'none' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div className="form-group">
                                        <label>Pincode</label>
                                        <div className="input-container">
                                            <Hash size={20} className="input-icon" />
                                            <input
                                                type="text"
                                                name="pincode"
                                                required
                                                value={formData.pincode}
                                                onChange={handleInputChange}
                                                placeholder="6-digit Pincode"
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <div className="input-container">
                                            <Phone size={20} className="input-icon" />
                                            <input
                                                type="tel"
                                                name="phone_number"
                                                required
                                                value={formData.phone_number}
                                                onChange={handleInputChange}
                                                placeholder="Mobile Number"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '32px', background: '#f8fafc', padding: '24px', borderRadius: '20px' }}>
                                    <div className="summary-row">
                                        <span>Subtotal</span>
                                        <span style={{ color: '#1e293b', fontWeight: '700' }}>₹{getCartTotal().toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span>Shipping Fee</span>
                                        <span style={{ color: '#16a34a', fontWeight: '700' }}>FREE</span>
                                    </div>
                                    <div className="summary-total">
                                        <span>Total</span>
                                        <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-place-order"
                                >
                                    {loading ? (
                                        <>Processing Order...</>
                                    ) : (
                                        <>Confirm Order <Send size={20} /></>
                                    )}
                                </button>

                                <p style={{ textAlign: 'center', fontSize: '0.875rem', color: '#94a3b8', marginTop: '20px' }}>
                                    Payments are secured with SSL encryption
                                </p>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CartPage;
