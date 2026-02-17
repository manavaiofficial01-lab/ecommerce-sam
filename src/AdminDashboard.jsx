import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingBag,
    Users,
    BarChart3,
    CheckCircle2,
    Truck,
    Clock,
    Search,
    ArrowLeft,
    ChevronRight,
    Filter,
    ArrowUpRight,
    TrendingUp,
    XCircle
} from 'lucide-react';
import { supabase } from '../supabase';
import './admin.css';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        totalCustomers: 0,
        pendingOrders: 0
    });
    const [salesByDay, setSalesByDay] = useState([]);
    const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'analytics'
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            setOrders(data || []);
            calculateStats(data || []);
            processSalesData(data || []);
        } catch (err) {
            console.error('Error fetching admin data:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const totalSales = data.reduce((acc, order) => acc + (order.total_amount || 0), 0);
        const customers = new Set(data.map(o => o.phone_number || o.username)).size;
        const pending = data.filter(o => (o.status || 'pending').toLowerCase() === 'pending').length;

        setStats({
            totalSales,
            totalOrders: data.length,
            totalCustomers: customers,
            pendingOrders: pending
        });
    };

    const processSalesData = (data) => {
        const dailySales = {};
        // Last 7 days
        data.forEach(order => {
            const date = new Date(order.created_at).toLocaleDateString();
            dailySales[date] = (dailySales[date] || 0) + (order.total_amount || 0);
        });

        const chartData = Object.entries(dailySales)
            .map(([date, amount]) => ({ date, amount }))
            .slice(0, 7)
            .reverse();

        setSalesByDay(chartData);
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status: newStatus })
                .eq('id', orderId);

            if (error) throw error;

            // Local update
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            // Recalculate stats
            calculateStats(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        } catch (err) {
            alert('Status update failed: ' + err.message);
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesStatus = filterStatus === 'All' || (order.status || 'pending').toLowerCase() === filterStatus.toLowerCase();
        const matchesSearch = order.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.id.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="admin-wrapper">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-logo" onClick={() => navigate('/')}>
                    <TrendingUp size={28} color="#be123c" />
                    <span>Admin Panel</span>
                </div>

                <nav className="admin-nav">
                    <button
                        className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        <LayoutDashboard size={20} /> Dashboard
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        <ShoppingBag size={20} /> Orders Management
                    </button>
                    <button className="nav-btn" onClick={() => navigate('/')}>
                        <ArrowLeft size={20} /> Back to Store
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="admin-content">
                <header className="admin-header">
                    <h2>{activeTab === 'analytics' ? 'Dashboard Overview' : 'Orders Management'}</h2>
                    <div className="admin-user">
                        <span>Welcome, Administrator</span>
                        <div className="admin-avatar">A</div>
                    </div>
                </header>

                {activeTab === 'analytics' && (
                    <div className="analytics-view">
                        <div className="stats-grid-premium">
                            {/* Total Sales Card */}
                            <div className="premium-stat-card">
                                <div className="p-card-header">
                                    <span className="p-card-title">Total Sales</span>
                                    <div className="p-card-icon sales"><BarChart3 size={20} /></div>
                                </div>
                                <div className="p-card-body">
                                    <div className="p-card-main">
                                        <h3 className="p-card-value">₹{stats.totalSales.toLocaleString('en-IN')}</h3>
                                        <div className="p-card-trend up">
                                            <TrendingUp size={14} /> <span>+12.5%</span>
                                        </div>
                                    </div>
                                    <div className="p-card-mini-chart">
                                        {[40, 60, 45, 80, 50, 90].map((h, i) => (
                                            <div key={i} className="mini-bar" style={{ height: `${h}%` }}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* New Orders Card */}
                            <div className="premium-stat-card">
                                <div className="p-card-header">
                                    <span className="p-card-title">New Orders</span>
                                    <div className="p-card-icon orders"><ShoppingBag size={20} /></div>
                                </div>
                                <div className="p-card-body">
                                    <div className="p-card-main">
                                        <h3 className="p-card-value">{stats.totalOrders}</h3>
                                        <div className="p-card-trend down">
                                            <TrendingUp size={14} style={{ transform: 'rotate(180deg)' }} /> <span>-2.4%</span>
                                        </div>
                                    </div>
                                    <div className="p-card-mini-chart">
                                        {[30, 50, 70, 40, 60, 35].map((h, i) => (
                                            <div key={i} className="mini-bar orders" style={{ height: `${h}%` }}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Active Users Card */}
                            <div className="premium-stat-card">
                                <div className="p-card-header">
                                    <span className="p-card-title">Active Users</span>
                                    <div className="p-card-icon customers"><Users size={20} /></div>
                                </div>
                                <div className="p-card-body">
                                    <div className="p-card-main">
                                        <h3 className="p-card-value">{stats.totalCustomers}</h3>
                                        <div className="p-card-trend up">
                                            <TrendingUp size={14} /> <span>+5.7%</span>
                                        </div>
                                    </div>
                                    <div className="p-card-mini-chart">
                                        {[20, 40, 60, 80, 90, 100].map((h, i) => (
                                            <div key={i} className="mini-bar customers" style={{ height: `${h}%` }}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Conversion Rate Card */}
                            <div className="premium-stat-card">
                                <div className="p-card-header">
                                    <span className="p-card-title">Conversion Rate</span>
                                    <div className="p-card-icon conversion"><TrendingUp size={20} /></div>
                                </div>
                                <div className="p-card-body">
                                    <div className="p-card-main">
                                        <h3 className="p-card-value">3.2%</h3>
                                        <div className="p-card-trend up">
                                            <TrendingUp size={14} /> <span>+0.4%</span>
                                        </div>
                                    </div>
                                    <div className="p-card-mini-chart">
                                        {[40, 45, 50, 55, 60, 75].map((h, i) => (
                                            <div key={i} className="mini-bar conversion" style={{ height: `${h}%` }}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="chart-section">
                            <div className="section-title">
                                <h3>Day-by-Day Sales Tracker</h3>
                                <span>Last 7 Days</span>
                            </div>
                            <div className="custom-chart">
                                {salesByDay.length > 0 ? salesByDay.map((day, i) => (
                                    <div key={i} className="chart-bar-group">
                                        <div
                                            className="chart-bar"
                                            style={{ height: `${Math.max(10, (day.amount / (Math.max(...salesByDay.map(d => d.amount)) || 1)) * 100)}%` }}
                                        >
                                            <span className="bar-tooltip">₹{day.amount.toLocaleString()}</span>
                                        </div>
                                        <span className="bar-label">{day.date.split('/')[0]}/{day.date.split('/')[1]}</span>
                                    </div>
                                )) : <p>No sales data yet</p>}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="orders-view">
                        <div className="orders-controls">
                            <div className="search-box">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search order ID or customer..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="filter-box">
                                <Filter size={18} />
                                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                    <option>All</option>
                                    <option>Pending</option>
                                    <option>Shipped</option>
                                    <option>Delivered</option>
                                    <option>Cancelled</option>
                                </select>
                            </div>
                        </div>

                        <div className="admin-table-container">
                            <table className="admin-orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.map(order => (
                                        <tr key={order.id}>
                                            <td className="order-id">#{order.id.slice(0, 8)}</td>
                                            <td>
                                                <div className="customer-info">
                                                    <span className="name">{order.username}</span>
                                                    <span className="phone">{order.phone_number}</span>
                                                </div>
                                            </td>
                                            <td className="amount">₹{order.total_amount?.toLocaleString()}</td>
                                            <td className="date">{new Date(order.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <span className={`status-pill ${order.status?.toLowerCase() || 'pending'}`}>
                                                    {order.status || 'Pending'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="status-actions">
                                                    <button
                                                        title="Ship Order"
                                                        onClick={() => handleStatusUpdate(order.id, 'Shipped')}
                                                        disabled={order.status === 'Shipped' || order.status === 'Delivered'}
                                                    >
                                                        <Truck size={16} />
                                                    </button>
                                                    <button
                                                        title="Deliver Order"
                                                        onClick={() => handleStatusUpdate(order.id, 'Delivered')}
                                                        disabled={order.status === 'Delivered' || order.status === 'Cancelled'}
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                    <button
                                                        title="Cancel Order"
                                                        onClick={() => handleStatusUpdate(order.id, 'Cancelled')}
                                                        disabled={order.status === 'Cancelled' || order.status === 'Delivered'}
                                                        className="cancel-btn-admin"
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredOrders.length === 0 && <div className="no-data">No orders found matching filters</div>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
