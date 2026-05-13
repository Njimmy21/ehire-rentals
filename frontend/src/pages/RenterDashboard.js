import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const PLACEHOLDER_PRODUCTS = [
  {
    productId:1, title:'DJI Mavic 3 Pro Drone',
    category:'Electronics', pricePerDay:25000,
    isAvailable:true, totalRentals:48,
    img:'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=200&q=80',
  },
  {
    productId:2, title:'Canon EOS R5 Camera',
    category:'Electronics', pricePerDay:18000,
    isAvailable:false, totalRentals:32,
    img:'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&q=80',
  },
  {
    productId:3, title:'Professional Drill Set',
    category:'Tools', pricePerDay:8000,
    isAvailable:true, totalRentals:67,
    img:'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=200&q=80',
  },
];

const PLACEHOLDER_RENTALS = [
  {
    orderId:1, status:'ACTIVE', rentalDays:3, totalCost:75000,
    endDate: new Date(Date.now() + 2*86400000),
    customer:{ fullName:'Grace Uwera', phone:'0781234567' },
    product:{ title:'DJI Mavic 3 Pro Drone' },
    payment:{ momoNumber:'0781234567', payerName:'Grace Uwera', status:'CONFIRMED' },
  },
  {
    orderId:2, status:'PENDING', rentalDays:1, totalCost:18000,
    endDate:null,
    customer:{ fullName:'Patrick Nkusi', phone:'0789876543' },
    product:{ title:'Canon EOS R5 Camera' },
    payment:{ momoNumber:'0789876543', payerName:'Patrick Nkusi', status:'PENDING' },
  },
  {
    orderId:3, status:'COMPLETED', rentalDays:2, totalCost:160000,
    endDate: new Date(Date.now() - 3*86400000),
    customer:{ fullName:'Alice Mukamana', phone:'0783456789' },
    product:{ title:'Toyota RAV4 2022' },
    payment:{ momoNumber:'0783456789', payerName:'Alice Mukamana', status:'CONFIRMED' },
  },
];

const STATUS_BADGE = {
  PENDING:   'badge-gold',
  PAID:      'badge-blue',
  ACTIVE:    'badge-green',
  COMPLETED: 'badge-orange',
  OVERDUE:   'badge-red',
};

export default function RenterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [active,    setActive]   = useState('overview');
  const [products,  setProducts] = useState([]);
  const [rentals,   setRentals]  = useState([]);
  const [loading,   setLoading]  = useState(true);
  const [confirmModal, setConfirmModal] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes] = await Promise.all([
          api.get('/products'),
        ]);
        const myProducts = pRes.data.data?.filter(
          p => p.renterId === user?.userId
        ) || [];
        setProducts(myProducts);
      } catch {
        setProducts(PLACEHOLDER_PRODUCTS);
        setRentals(PLACEHOLDER_RENTALS);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const display    = products.length > 0 ? products : PLACEHOLDER_PRODUCTS;
  const rentalList = rentals.length  > 0 ? rentals  : PLACEHOLDER_RENTALS;

  const totalEarnings = rentalList
    .filter(r => r.status === 'COMPLETED')
    .reduce((sum, r) => sum + Number(r.totalCost), 0);

  const handleConfirmPayment = async (orderId) => {
    try {
      await api.put(`/rentals/${orderId}/confirm-payment`);
      setRentals(prev => prev.map(r =>
        r.orderId === orderId
          ? { ...r, status:'PAID', payment:{ ...r.payment, status:'CONFIRMED' } }
          : r
      ));
      setConfirmModal(null);
    } catch {
      setConfirmModal(null);
    }
  };

  return (
    <div className="dashboard-layout">

      {/* ── SIDEBAR ─────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          E-<span>HIRE</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">Dashboard</div>
          {[
            { id:'overview',  icon:'📊', label:'Overview'      },
            { id:'products',  icon:'📦', label:'My Products'   },
            { id:'rentals',   icon:'🔄', label:'Active Rentals' },
            { id:'payments',  icon:'💳', label:'Payments'      },
            { id:'earnings',  icon:'💰', label:'Earnings'      },
          ].map(item => (
            <button
              key={item.id}
              className={`sidebar-link ${active===item.id?'active':''}`}
              onClick={() => setActive(item.id)}
              style={{ width:'100%', background:'none', border:'none', cursor:'pointer' }}
            >
              <span className="s-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div className="sidebar-section" style={{ marginTop:16 }}>Manage</div>
          <Link to="/renter/add-product" className="sidebar-link">
            <span className="s-icon">➕</span>
            Add Product
          </Link>
          <Link to="/products" className="sidebar-link">
            <span className="s-icon">🔍</span>
            Browse All
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">
            {user?.fullName?.charAt(0) || 'R'}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div className="sidebar-user-name">
              {user?.fullName || 'Renter'}
            </div>
            <div className="sidebar-user-role">Renter Account</div>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{
              background:'none', border:'none',
              color:'var(--muted)', cursor:'pointer', fontSize:18,
            }}
          >
            🚪
          </button>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────── */}
      <main className="dashboard-main">

        {/* ── OVERVIEW ──────────────────────── */}
        {active === 'overview' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">
                Renter Dashboard
              </h1>
              <p className="dash-sub">
                Manage your listings and track your rentals
              </p>
            </div>

            {/* Stats */}
            <div className="grid-4" style={{ marginBottom:32 }}>
              {[
                { icon:'📦', label:'Total Products', value:display.length,   color:'' },
                { icon:'🟢', label:'Available',
                  value:display.filter(p=>p.isAvailable).length, color:'blue' },
                { icon:'🔄', label:'Active Rentals',
                  value:rentalList.filter(r=>r.status==='ACTIVE').length, color:'green' },
                { icon:'💰', label:'Total Earned',
                  value:`RWF ${totalEarnings.toLocaleString()}`, color:'gold' },
              ].map((s,i) => (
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

            {/* Pending payments alert */}
            {rentalList.some(r => r.payment?.status === 'PENDING') && (
              <div style={{
                background:'rgba(255,215,0,0.08)',
                border:'1px solid rgba(255,215,0,0.2)',
                borderRadius:16, padding:20,
                display:'flex', alignItems:'center',
                justifyContent:'space-between',
                marginBottom:32,
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <span style={{ fontSize:24 }}>⚠️</span>
                  <div>
                    <div style={{ fontWeight:700, marginBottom:2 }}>
                      Pending Payment Confirmation
                    </div>
                    <div style={{ fontSize:14, color:'var(--muted)' }}>
                      You have payments waiting for your confirmation
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setActive('payments')}
                >
                  Review →
                </button>
              </div>
            )}

            {/* Recent rentals */}
            <div style={{ marginBottom:32 }}>
              <div style={{
                display:'flex', alignItems:'center',
                justifyContent:'space-between', marginBottom:16,
              }}>
                <h2 style={{ fontFamily:'Syne', fontSize:20, fontWeight:700 }}>
                  Recent Rentals
                </h2>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setActive('rentals')}
                >
                  View All →
                </button>
              </div>
              <RentalsTable
                rentals={rentalList.slice(0,3)}
                onConfirm={r => setConfirmModal(r)}
              />
            </div>

            {/* My products quick view */}
            <div>
              <div style={{
                display:'flex', alignItems:'center',
                justifyContent:'space-between', marginBottom:16,
              }}>
                <h2 style={{ fontFamily:'Syne', fontSize:20, fontWeight:700 }}>
                  My Products
                </h2>
                <Link
                  to="/renter/add-product"
                  className="btn btn-primary btn-sm"
                >
                  + Add Product
                </Link>
              </div>
              <div className="grid-3">
                {display.slice(0,3).map(p => (
                  <ProductMiniCard key={p.productId} product={p} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── MY PRODUCTS ───────────────────── */}
        {active === 'products' && (
          <div>
            <div className="dash-header">
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div>
                  <h1 className="dash-title">My Products</h1>
                  <p className="dash-sub">{display.length} products listed</p>
                </div>
                <Link to="/renter/add-product" className="btn btn-primary">
                  ➕ Add New Product
                </Link>
              </div>
            </div>
            <div className="grid-3">
              {display.map(p => (
                <ProductMiniCard key={p.productId} product={p} showActions />
              ))}
            </div>
          </div>
        )}

        {/* ── ACTIVE RENTALS ────────────────── */}
        {active === 'rentals' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">Active Rentals</h1>
              <p className="dash-sub">Track all your ongoing rentals</p>
            </div>
            <RentalsTable
              rentals={rentalList}
              onConfirm={r => setConfirmModal(r)}
            />
          </div>
        )}

        {/* ── PAYMENTS ──────────────────────── */}
        {active === 'payments' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">Payments</h1>
              <p className="dash-sub">
                Review and confirm customer payments
              </p>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {rentalList.map(rental => (
                <div
                  key={rental.orderId}
                  style={{
                    background:'var(--card)',
                    border:`1px solid ${rental.payment?.status==='PENDING'
                      ? 'rgba(255,215,0,0.3)' : 'var(--border)'}`,
                    borderRadius:20, padding:24,
                  }}
                >
                  <div style={{
                    display:'flex', alignItems:'center',
                    justifyContent:'space-between', flexWrap:'wrap', gap:16,
                  }}>
                    <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                      <div style={{
                        width:48, height:48, borderRadius:12,
                        background:'var(--card2)',
                        display:'flex', alignItems:'center',
                        justifyContent:'center', fontSize:22,
                      }}>
                        💳
                      </div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:16 }}>
                          {rental.customer?.fullName}
                        </div>
                        <div style={{ fontSize:13, color:'var(--muted)' }}>
                          MoMo: {rental.payment?.momoNumber}
                        </div>
                        <div style={{ fontSize:13, color:'var(--muted)' }}>
                          Name: {rental.payment?.payerName}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign:'right' }}>
                      <div style={{
                        fontFamily:'Syne', fontSize:24,
                        fontWeight:800, color:'var(--green)',
                        marginBottom:4,
                      }}>
                        RWF {Number(rental.totalCost).toLocaleString()}
                      </div>
                      <div style={{ fontSize:13, color:'var(--muted)' }}>
                        {rental.rentalDays} days —{' '}
                        {rental.product?.title}
                      </div>
                    </div>

                    <div>
                      {rental.payment?.status === 'PENDING' ? (
                        <button
                          className="btn btn-success"
                          onClick={() => setConfirmModal(rental)}
                        >
                          ✅ Confirm Payment
                        </button>
                      ) : (
                        <span className="badge badge-green">
                          ✅ Confirmed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── EARNINGS ──────────────────────── */}
        {active === 'earnings' && (
          <div>
            <div className="dash-header">
              <h1 className="dash-title">Earnings</h1>
              <p className="dash-sub">Your revenue overview</p>
            </div>

            {/* Big earnings number */}
            <div style={{
              background:'linear-gradient(135deg,#1a1f2e,#0e1117)',
              border:'1px solid var(--border)',
              borderRadius:24, padding:48,
              textAlign:'center', marginBottom:32,
              position:'relative', overflow:'hidden',
            }}>
              <div style={{
                position:'absolute', right:-60, top:-60,
                width:300, height:300,
                background:'radial-gradient(circle,rgba(46,213,115,0.1) 0%,transparent 70%)',
                borderRadius:'50%',
              }} />
              <div style={{
                fontSize:13, fontWeight:700, color:'var(--green)',
                textTransform:'uppercase', letterSpacing:'0.1em',
                marginBottom:12,
              }}>
                Total Earnings
              </div>
              <div style={{
                fontFamily:'Syne', fontSize:64, fontWeight:800,
                background:'linear-gradient(135deg,#2ed573,#00d4aa)',
                WebkitBackgroundClip:'text',
                WebkitTextFillColor:'transparent',
                marginBottom:8,
              }}>
                RWF {totalEarnings.toLocaleString()}
              </div>
              <div style={{ fontSize:15, color:'var(--muted)' }}>
                From {rentalList.filter(r=>r.status==='COMPLETED').length} completed rentals
              </div>
            </div>

            {/* Earnings per product */}
            <div className="table-wrap">
              <div className="table-head">
                <div className="table-head-title">Earnings by Product</div>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Rentals</th>
                    <th>Earnings</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {display.map(p => (
                    <tr key={p.productId}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <img
                            src={
                              p.img ||
                              (p.images?.[0]
                                ? `http://localhost:5000${p.images[0]}`
                                : 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=60&q=80')
                            }
                            alt=""
                            style={{ width:44, height:44, borderRadius:10, objectFit:'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight:600 }}>{p.title}</div>
                            <div style={{ fontSize:12, color:'var(--muted)' }}>
                              {p.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{p.totalRentals} rentals</td>
                      <td>
                        <strong style={{ color:'var(--green)' }}>
                          RWF {(p.totalRentals * p.pricePerDay).toLocaleString()}
                        </strong>
                      </td>
                      <td>
                        <span className={`badge ${p.isAvailable ? 'badge-green' : 'badge-red'}`}>
                          {p.isAvailable ? 'Available' : 'Rented Out'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ── CONFIRM MODAL ───────────────────── */}
      {confirmModal && (
        <div className="modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign:'center', marginBottom:24 }}>
              <div style={{ fontSize:48, marginBottom:16 }}>💳</div>
              <h2 style={{ fontFamily:'Syne', fontSize:24, fontWeight:800, marginBottom:8 }}>
                Confirm Payment?
              </h2>
              <p style={{ fontSize:15, color:'var(--muted)' }}>
                Please verify you received the MoMo payment before confirming
              </p>
            </div>

            <div style={{
              background:'var(--card2)', borderRadius:16,
              padding:20, marginBottom:28,
            }}>
              {[
                ['Customer',    confirmModal.customer?.fullName],
                ['MoMo Number', confirmModal.payment?.momoNumber],
                ['Payer Name',  confirmModal.payment?.payerName],
                ['Amount',      `RWF ${Number(confirmModal.totalCost).toLocaleString()}`],
                ['Product',     confirmModal.product?.title],
              ].map(([label, value]) => (
                <div key={label} style={{
                  display:'flex', justifyContent:'space-between',
                  padding:'10px 0', borderBottom:'1px solid var(--border)',
                  fontSize:14,
                }}>
                  <span style={{ color:'var(--muted)' }}>{label}</span>
                  <span style={{ fontWeight:600 }}>{value}</span>
                </div>
              ))}
            </div>

            <div style={{ display:'flex', gap:12 }}>
              <button
                className="btn btn-ghost btn-full"
                onClick={() => setConfirmModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-success btn-full"
                onClick={() => handleConfirmPayment(confirmModal.orderId)}
              >
                ✅ Yes, Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ── Rentals Table ─────────────────────────────────────────
function RentalsTable({ rentals, onConfirm }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Product</th>
            <th>Days</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rentals.map(r => (
            <tr key={r.orderId}>
              <td>
                <div>
                  <div style={{ fontWeight:600 }}>{r.customer?.fullName}</div>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>
                    {r.customer?.phone}
                  </div>
                </div>
              </td>
              <td>{r.product?.title}</td>
              <td>{r.rentalDays} days</td>
              <td>
                <strong>RWF {Number(r.totalCost).toLocaleString()}</strong>
              </td>
              <td>
                <span className={`badge ${STATUS_BADGE[r.status] || 'badge-blue'}`}>
                  {r.status}
                </span>
              </td>
              <td>
                {r.payment?.status === 'PENDING' ? (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => onConfirm(r)}
                  >
                    Confirm
                  </button>
                ) : (
                  <span style={{ fontSize:13, color:'var(--muted)' }}>—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Product Mini Card ─────────────────────────────────────
function ProductMiniCard({ product, showActions }) {
  return (
    <div style={{
      background:'var(--card)', border:'1px solid var(--border)',
      borderRadius:20, overflow:'hidden',
      transition:'all 0.3s',
    }}>
      <div style={{ position:'relative', height:160 }}>
        <img
          src={
            product.img ||
            (product.images?.[0]
              ? `http://localhost:5000${product.images[0]}`
              : 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300&q=80')
          }
          alt={product.title}
          style={{ width:'100%', height:'100%', objectFit:'cover' }}
        />
        <div style={{
          position:'absolute', top:12, right:12,
        }}>
          <span className={`badge ${product.isAvailable ? 'badge-green' : 'badge-red'}`}>
            {product.isAvailable ? '● Available' : '● Rented'}
          </span>
        </div>
      </div>
      <div style={{ padding:16 }}>
        <div style={{
          fontFamily:'Syne', fontWeight:700,
          fontSize:15, marginBottom:4,
          whiteSpace:'nowrap', overflow:'hidden',
          textOverflow:'ellipsis',
        }}>
          {product.title}
        </div>
        <div style={{
          fontSize:13, color:'var(--muted)', marginBottom:12,
        }}>
          {product.totalRentals} rentals · {product.category}
        </div>
        <div style={{
          display:'flex', alignItems:'center',
          justifyContent:'space-between',
        }}>
          <div style={{
            fontFamily:'Syne', fontWeight:800, fontSize:18,
          }}>
            RWF {Number(product.pricePerDay).toLocaleString()}
            <span style={{
              fontSize:12, color:'var(--muted)',
              fontWeight:400, fontFamily:'DM Sans',
            }}>
              {' '}/day
            </span>
          </div>
          {showActions && (
            <button className="btn btn-ghost btn-sm">
              Edit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}