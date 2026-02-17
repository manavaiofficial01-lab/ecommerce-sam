import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShoppingBag,
    ArrowLeft,
    Package,
    Truck,
    CheckCircle2,
    Clock,
    MapPin,
    Calendar,
    RefreshCw,
    XCircle
} from 'lucide-react';
import { supabase } from '../supabase';
import './tracking.css';

const TrackingPage = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const userProfile = JSON.parse(localStorage.getItem('shop_user'));

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            let query = supabase.from('orders').select('*').order('created_at', { ascending: false });

            if (userProfile?.full_name) {
                query = query.eq('username', userProfile.full_name);
            }

            const { data, error } = await query;
            if (error) throw error;
            setOrders(data || []);
        } catch (err) {
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIndex = (status) => {
        const statuses = ['pending', 'shipped', 'delivered'];
        return statuses.indexOf((status || 'pending').toLowerCase());
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="tracking-page-wrapper">
            <div className="tracking-container">
                <header className="tracking-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                        <div style={{ width: '40px', height: '40px', background: '#be123c', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <ShoppingBag size={24} />
                        </div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b', margin: 0 }}>My Orders</h1>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button onClick={fetchOrders} className="qty-btn" style={{ padding: '10px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
                            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                        </button>
                        <button onClick={() => navigate('/')} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '10px 20px', borderRadius: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <ArrowLeft size={18} /> Shop
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '100px' }}>
                        <RefreshCw size={40} className="animate-spin" color="#be123c" />
                        <p style={{ marginTop: '20px', color: '#64748b', fontWeight: '500' }}>Loading your orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="empty-state">
                        <div style={{ width: '80px', height: '80px', background: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', color: '#94a3b8' }}>
                            <Package size={40} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b' }}>No orders found</h2>
                        <p style={{ color: '#64748b', marginBottom: '32px' }}>You haven't placed any orders yet.</p>
                        <button onClick={() => navigate('/')} style={{ background: '#be123c', color: 'white', padding: '12px 24px', borderRadius: '12px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    orders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-meta">
                                <div>
                                    <span className="order-id-badge">ORDER #{order.id.slice(0, 8).toUpperCase()}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', color: '#64748b', fontSize: '0.875rem' }}>
                                        <Calendar size={14} /> {formatDate(order.created_at)}
                                    </div>
                                </div>
                                <div className={`order-status-badge status-${(order.status || 'pending').toLowerCase()}`}>
                                    {(order.status || 'pending').toLowerCase() === 'pending' && <Clock size={16} />}
                                    {(order.status || 'pending').toLowerCase() === 'shipped' && <Truck size={16} />}
                                    {(order.status || 'pending').toLowerCase() === 'delivered' && <CheckCircle2 size={16} />}
                                    {(order.status || 'pending').toLowerCase() === 'cancelled' && <XCircle size={16} />}
                                    {order.status || 'Pending'}
                                </div>
                            </div>

                            {(order.status || 'pending').toLowerCase() === 'cancelled' ? (
                                <div style={{
                                    background: '#fef2f2',
                                    padding: '16px',
                                    borderRadius: '16px',
                                    margin: '30px 0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    border: '1px solid #fee2e2',
                                    color: '#991b1b',
                                    fontWeight: '600'
                                }}>
                                    <XCircle size={24} />
                                    <span>This order has been cancelled and will not be processed further.</span>
                                </div>
                            ) : (
                                <div className="status-timeline">
                                    <div className={`status-step ${getStatusIndex(order.status) >= 0 ? 'completed' : ''} ${getStatusIndex(order.status) === 0 ? 'active' : ''}`}>
                                        <div className="step-circle"><Clock size={16} /></div>
                                        <span className="step-label">Ordered</span>
                                    </div>
                                    <div className={`status-step ${getStatusIndex(order.status) >= 1 ? 'completed' : ''} ${getStatusIndex(order.status) === 1 ? 'active' : ''}`}>
                                        <div className="step-circle"><Truck size={16} /></div>
                                        <span className="step-label">Shipped</span>
                                    </div>
                                    <div className={`status-step ${getStatusIndex(order.status) >= 2 ? 'completed' : ''} ${getStatusIndex(order.status) === 2 ? 'active' : ''}`}>
                                        <div className="step-circle"><CheckCircle2 size={16} /></div>
                                        <span className="step-label">Delivered</span>
                                    </div>
                                </div>
                            )}

                            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', display: 'flex', gap: '20px', marginBottom: '24px' }}>
                                <MapPin size={20} color="#64748b" />
                                <div>
                                    <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#1e293b', margin: '0 0 4px 0' }}>Shipping Address:</p>
                                    <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
                                        {order.username}<br />
                                        {order.shipping_address}<br />
                                        Pincode: {order.pincode}
                                    </p>
                                </div>
                            </div>

                            <div className="order-items-scroll">
                                {(order.items || []).map((item, idx) => (
                                    <div key={idx} className="mini-item" title={item.name}>
                                        <img src={item.image} alt={item.name} className="mini-img" />
                                        <span className="mini-name">{item.name}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer">
                                <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: '600' }}>
                                    {(order.items || []).length} {(order.items || []).length === 1 ? 'item' : 'items'}
                                </div>
                                <div className="total-pill">
                                    ₹{(order.total_amount || 0).toLocaleString('en-IN')}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div >
    );
};

export default TrackingPage;
