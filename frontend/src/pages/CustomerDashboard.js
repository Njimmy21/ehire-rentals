import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// Live countdown timer hook
function useCountdown(endDate) {
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    if (!endDate) return;
    const calc = () => {
      const diff = new Date(endDate) - new Date();
      if (diff <= 0) return setTimeLeft({ d:0, h:0, m:0, s:0 });
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  return timeLeft;
}

// Status badge colors
const STATUS_BADGE = {
  PENDING:   'badge-gold',
  PAID:      'badge-blue',
  ACTIVE:    'badge-green',
  COMPLETED: 'badge-orange',
  OVERDUE:   'badge-red',
  CANCELLED: 'badge-red',
};

const PLACEHOLDER_ORDERS = [
  {
    orderId: 1,
    status: 'ACTIVE',
    rentalDays: 3,
    totalCost: 75000,
    startDate: new Date(),
    endDate: new Date(Date.now() + 2 * 86400000 + 14 * 3600000),
    product: {
      title: 'DJI Mavic 3 Pro Drone',
      category: 'Electronics',
      img: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=200&q=80',
    },
    payment: { status: 'CONFIRMED', momoNumber: '0781234567' },
  },
  {
    orderId: 2,
    status: 'PENDING',
    rentalDays: 1,
    totalCost: 18000,
    startDate: null,
    endDate: null,
    product: {
      title: 'Canon EOS R5 Camera',
      category: 'Electronics',
      img: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&q=80',
    },
    payment: { status: 'PENDING', momoNumber: '' },
  },
  {
    orderId: 3,
    status: 'COMPLETED',
    rentalDays: 2,
    totalCost: 160000,
    startDate: new Date(Date.now() - 5 * 86400000),
    endDate: new Date(Date.now() - 3 * 86400000),
    product: {
      title: 'Toyota RAV4 2022',
      category: 'Vehicles',
      img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200&q=80',
    },
    payment: { status: 'CONFIRMED', momoNumber: '0781234567' },
  },
];

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [active,  setActive]  = useState('overview');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/rentals/my-orders');
        setOrders(res.data.data || []);
      } catch {
        setOrders(PLACEHOLDER_ORDERS);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const display = orders.length > 0 ? orders : PLACEHOLDER_ORDERS;

  const activeOrder = display.find(o => o.status === 'ACTIVE');
  const totalSpent  = display
    .filter(o => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + Number(o.totalCost), 0);

  return (
    <div className="dashboard-layout">

      {/* ── SIDEBAR ─────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          E-<span>HIRE</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">Main</div>

          {[
            { id:'overview',  icon:'🏠', label:'Overview'    },
            { id:'rentals',   icon:'📦', label:'My Rentals'  },
            { id:'active',    icon:'⏱️', label:'Active Timer' },
            { id:'wishlist',  icon:'❤️', label:'Wishlist'    },
          ].map(item => (
            <button
              key={item.id}
              className={`sidebar-link ${active === item.id ? 'active' : ''}`}
              onClick={() => setActive(item.id)}
              style={{ width:'100%', background:'none', border:'none', cursor:'pointer' }}
            >
              <span className="s-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div className="sidebar-section" style={{ marginTop:16 }}>Browse</div>
          <Link to="/products" className="sidebar-link">
            <span className="s-icon">🔍</span>
            Browse Products
          </Link>
        </nav>

        {/* User info */}
        <div className="sidebar-bottom">
          <div className="sidebar-avatar">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div className="sidebar-user-name">
              {user?.fullName || 'Customer'}
            </div>
            <div className="sidebar-user-role">Customer Account</div>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{
              background:'none', border:'none',
              color:'var(--muted)', cursor:'pointer', fontSize:18,
            }}
            title="Logout"
          >
            🚪
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ────────────────────── */}
      <main className="dashboard-main">

        {/* ── OVERVIEW ──────────────────────── */}
        {active === 'overview' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">
                Welcome back, {user?.fullName?.split(' ')[0]} 👋
              </h1>
              <p className="dash-sub">
                Here's what's happening with your rentals
              </p>
            </div>

            {/* Stats */}
            <div className="grid-4" style={{ marginBottom:32 }}>
              {[
                {
                  icon:'📦', label:'Total Rentals',
                  value: display.length, color:'',
                },
                {
                  icon:'⏱️', label:'Active Rentals',
                  value: display.filter(o => o.status==='ACTIVE').length,
                  color:'blue',
                },
                {
                  icon:'✅', label:'Completed',
                  value: display.filter(o => o.status==='COMPLETED').length,
                  color:'green',
                },
                {
                  icon:'💰', label:'Total Spent',
                  value: `RWF ${totalSpent.toLocaleString()}`,
                  color:'gold',
                },
              ].map((s, i) => (
                <div key={i} className={`stat-card ${s.color}`}>
                  <div className="stat-icon"
                    style={{ background:'rgba(255,107,53,0.1)' }}
                  >
                    {s.icon}
                  </div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Active rental countdown */}
            {activeOrder && (
              <div style={{ marginBottom:32 }}>
                <h2 style={{
                  fontFamily:'Syne', fontSize:20,
                  fontWeight:700, marginBottom:16,
                }}>
                  ⏱️ Active Rental
                </h2>
                <CountdownCard order={activeOrder} />
              </div>
            )}

            {/* Recent orders */}
            <div>
              <div style={{
                display:'flex', alignItems:'center',
                justifyContent:'space-between', marginBottom:16,
              }}>
                <h2 style={{ fontFamily:'Syne', fontSize:20, fontWeight:700 }}>
                  Recent Orders
                </h2>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setActive('rentals')}
                >
                  View All →
                </button>
              </div>
              <OrdersTable orders={display.slice(0, 3)} />
            </div>
          </div>
        )}

        {/* ── MY RENTALS ────────────────────── */}
        {active === 'rentals' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">My Rentals</h1>
              <p className="dash-sub">All your rental orders in one place</p>
            </div>
            <OrdersTable orders={display} />
          </div>
        )}

        {/* ── ACTIVE TIMER ──────────────────── */}
        {active === 'active' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">Active Timer</h1>
              <p className="dash-sub">Track your live rental countdown</p>
            </div>
            {activeOrder ? (
              <CountdownCard order={activeOrder} large />
            ) : (
              <div style={{ textAlign:'center', padding:'80px 0' }}>
                <div style={{ fontSize:64, marginBottom:16 }}>⏱️</div>
                <h3 style={{ fontFamily:'Syne', fontSize:24, marginBottom:8 }}>
                  No Active Rentals
                </h3>
                <p style={{ color:'var(--muted)', marginBottom:24 }}>
                  You don't have any active rentals right now
                </p>
                <Link to="/products" className="btn btn-primary">
                  Browse Products
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── WISHLIST ──────────────────────── */}
        {active === 'wishlist' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">My Wishlist</h1>
              <p className="dash-sub">Products you saved for later</p>
            </div>
            <div style={{ textAlign:'center', padding:'80px 0' }}>
              <div style={{ fontSize:64, marginBottom:16 }}>❤️</div>
              <h3 style={{ fontFamily:'Syne', fontSize:24, marginBottom:8 }}>
                Your Wishlist is Empty
              </h3>
              <p style={{ color:'var(--muted)', marginBottom:24 }}>
                Browse products and click the heart icon to save them
              </p>
              <Link to="/products" className="btn btn-primary">
                Browse Products
              </Link>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

// ── Countdown Card ────────────────────────────────────────
function CountdownCard({ order, large }) {
  const countdown = useCountdown(order?.endDate);

  return (
    <div style={{
      background:'var(--card)', border:'1px solid var(--border)',
      borderRadius:24, padding:large ? 48 : 32,
      textAlign:'center', position:'relative', overflow:'hidden',
    }}>
      <div style={{
        position:'absolute', inset:0,
        background:'radial-gradient(ellipse 60% 40% at 50% 0%,rgba(255,107,53,0.06) 0%,transparent 60%)',
      }} />

      <div style={{ position:'relative' }}>
        <div style={{
          fontSize:12, fontWeight:700, color:'var(--accent)',
          textTransform:'uppercase', letterSpacing:'0.1em',
          marginBottom:8,
        }}>
          ⏱️ Time Remaining
        </div>

        <div style={{
          fontFamily:'Syne', fontSize:16,
          fontWeight:700, marginBottom:24,
        }}>
          {order?.product?.title}
        </div>

        {/* Countdown units */}
        <div style={{
          display:'flex', gap:12,
          justifyContent:'center', marginBottom:24,
        }}>
          {[
            { val: countdown.d, label:'Days'    },
            { val: countdown.h, label:'Hours'   },
            { val: countdown.m, label:'Minutes' },
            { val: countdown.s, label:'Seconds' },
          ].map((unit, i) => (
            <React.Fragment key={i}>
              <div style={{
                background:'var(--card2)', border:'1px solid var(--border)',
                borderRadius:12, padding:large ? '20px 24px' : '14px 18px',
                minWidth:large ? 90 : 72,
              }}>
                <div style={{
                  fontFamily:'Syne',
                  fontSize: large ? 52 : 38,
                  fontWeight:800, lineHeight:1,
                  background:'var(--grad)',
                  WebkitBackgroundClip:'text',
                  WebkitTextFillColor:'transparent',
                }}>
                  {String(unit.val ?? 0).padStart(2,'0')}
                </div>
                <div style={{
                  fontSize:10, color:'var(--muted)', fontWeight:600,
                  textTransform:'uppercase', letterSpacing:'0.08em',
                  marginTop:6,
                }}>
                  {unit.label}
                </div>
              </div>
              {i < 3 && (
                <div style={{
                  fontFamily:'Syne', fontSize:large ? 36 : 28,
                  fontWeight:800, color:'var(--muted)',
                  alignSelf:'center', marginBottom:16,
                  animation:'pulse 1s infinite',
                }}>
                  :
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* End date */}
        <div style={{ fontSize:14, color:'var(--muted)' }}>
          Returns on:{' '}
          <strong style={{ color:'var(--white)' }}>
            {order?.endDate
              ? new Date(order.endDate).toLocaleDateString('en-RW', {
                  weekday:'long', year:'numeric',
                  month:'long', day:'numeric',
                })
              : 'N/A'}
          </strong>
        </div>
      </div>
    </div>
  );
}

// ── Orders Table ──────────────────────────────────────────
function OrdersTable({ orders }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Days</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.orderId}>
              <td>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <img
                    src={
                      order.product?.img ||
                      (order.product?.images?.[0]
                        ? `http://localhost:5000${order.product.images[0]}`
                        : 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=60&q=80')
                    }
                    alt=""
                    style={{
                      width:44, height:44, borderRadius:10,
                      objectFit:'cover',
                    }}
                  />
                  <div>
                    <div style={{ fontWeight:600, fontSize:14 }}>
                      {order.product?.title}
                    </div>
                    <div style={{ fontSize:12, color:'var(--muted)' }}>
                      #{order.orderId}
                    </div>
                  </div>
                </div>
              </td>
              <td>{order.rentalDays} days</td>
              <td>
                <strong>
                  RWF {Number(order.totalCost).toLocaleString()}
                </strong>
              </td>
              <td>
                <span className={`badge ${STATUS_BADGE[order.status] || 'badge-blue'}`}>
                  {order.status}
                </span>
              </td>
              <td style={{ color:'var(--muted)' }}>
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleDateString()
                  : new Date().toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}