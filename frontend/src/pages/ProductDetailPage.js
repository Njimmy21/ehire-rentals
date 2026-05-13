import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const PLACEHOLDER_DETAIL = {
  productId: 1,
  title: 'DJI Mavic 3 Pro Drone',
  category: 'Electronics',
  description: 'Professional-grade drone with Hasselblad camera system. Perfect for aerial photography, videography, and surveying. Includes 3 batteries, carrying case, and ND filters. Maximum flight time of 46 minutes per battery.',
  pricePerDay: 25000,
  penaltyRatePerDay: 5000,
  location: 'Kigali City, Rwanda',
  isAvailable: true,
  images: [
    'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80',
    'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80',
    'https://images.unsplash.com/photo-1524143986875-3b098d78b363?w=800&q=80',
    'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=800&q=80',
  ],
  renter: {
    fullName: 'Eric Muvunyi',
    trustScore: '4.9',
    phone: '0781234567',
    momoNumber: '0781234567',
  },
  totalRentals: 48,
};

export default function ProductDetailPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { token, user } = useAuth();
  const [product,  setProduct]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [days,     setDays]     = useState(1);
  const [mainImg,  setMainImg]  = useState(0);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.data);
      } catch {
        setProduct(PLACEHOLDER_DETAIL);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const totalCost  = product ? product.pricePerDay * days : 0;
  const images     = product?.images?.length > 0
    ? product.images
    : PLACEHOLDER_DETAIL.images;

  const handleRent = async () => {
    if (!token) {
      toast.error('Please login to rent this product');
      navigate('/login');
      return;
    }
    if (user?.role !== 'CUSTOMER') {
      toast.error('Only customers can rent products');
      return;
    }
    setOrdering(true);
    try {
      const res = await api.post('/rentals', {
        productId: product.productId,
        rentalDays: days,
      });
      toast.success('Order created! Proceed to payment 💳');
      navigate(`/payment/${res.data.data.orderId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create order');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop:120, minHeight:'100vh' }}>
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:48 }}>
            <div>
              <div className="skeleton" style={{ height:400, borderRadius:24, marginBottom:12 }} />
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
                {[...Array(4)].map((_,i) => (
                  <div key={i} className="skeleton" style={{ height:80, borderRadius:12 }} />
                ))}
              </div>
            </div>
            <div>
              <div className="skeleton" style={{ height:32, marginBottom:16 }} />
              <div className="skeleton" style={{ height:20, width:'60%', marginBottom:32 }} />
              <div className="skeleton" style={{ height:200, borderRadius:16 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const p = product || PLACEHOLDER_DETAIL;

  return (
    <div style={{ paddingTop:100, minHeight:'100vh', paddingBottom:80 }}>
      <div className="container">

        {/* Breadcrumb */}
        <div style={{
          display:'flex', alignItems:'center', gap:8,
          fontSize:14, color:'var(--muted)', marginBottom:32, paddingTop:24,
        }}>
          <span
            style={{ cursor:'pointer', color:'var(--accent)' }}
            onClick={() => navigate('/')}
          >
            Home
          </span>
          <span>›</span>
          <span
            style={{ cursor:'pointer', color:'var(--accent)' }}
            onClick={() => navigate('/products')}
          >
            Products
          </span>
          <span>›</span>
          <span>{p.title}</span>
        </div>

        <div style={{
          display:'grid', gridTemplateColumns:'1.2fr 1fr',
          gap:48, alignItems:'start',
        }}>

          {/* ── IMAGE GALLERY ─────────────────── */}
          <div style={{ position:'sticky', top:100 }}>

            {/* Main image */}
            <div style={{
              borderRadius:24, overflow:'hidden',
              marginBottom:12, aspectRatio:'4/3',
              border:'1px solid var(--border)',
            }}>
              <img
                src={
                  images[mainImg]?.startsWith('http')
                    ? images[mainImg]
                    : `http://localhost:5000${images[mainImg]}`
                }
                alt={p.title}
                style={{ width:'100%', height:'100%', objectFit:'cover' }}
              />
            </div>

            {/* Thumbnails */}
            <div style={{
              display:'grid',
              gridTemplateColumns:'repeat(4,1fr)', gap:10,
            }}>
              {images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setMainImg(i)}
                  style={{
                    aspectRatio:'1', borderRadius:12, overflow:'hidden',
                    cursor:'pointer', border:`2px solid ${mainImg===i ? 'var(--accent)' : 'transparent'}`,
                    transition:'all 0.2s',
                  }}
                >
                  <img
                    src={img?.startsWith('http') ? img : `http://localhost:5000${img}`}
                    alt=""
                    style={{ width:'100%', height:'100%', objectFit:'cover' }}
                  />
                </div>
              ))}
            </div>

          </div>

          {/* ── PRODUCT INFO ──────────────────── */}
          <div>

            <span className="badge badge-blue" style={{ marginBottom:16 }}>
              {p.category}
            </span>

            <h1 style={{
              fontFamily:'Syne', fontSize:36, fontWeight:800,
              marginBottom:16, lineHeight:1.1,
            }}>
              {p.title}
            </h1>

            {/* Meta */}
            <div style={{
              display:'flex', gap:24, marginBottom:24,
              flexWrap:'wrap',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:14 }}>
                <span>📍</span>
                <span style={{ color:'var(--muted)' }}>{p.location}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:14 }}>
                <span style={{ color:'var(--gold)' }}>★</span>
                <span>{p.renter?.trustScore} rating</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:14 }}>
                <span>📦</span>
                <span style={{ color:'var(--muted)' }}>{p.totalRentals} rentals</span>
              </div>
            </div>

            {/* Description */}
            <p style={{
              fontSize:16, color:'var(--off)', lineHeight:1.8,
              marginBottom:32, paddingBottom:32,
              borderBottom:'1px solid var(--border)',
            }}>
              {p.description}
            </p>

            {/* Renter info */}
            <div style={{
              display:'flex', alignItems:'center', gap:16,
              marginBottom:32, padding:20,
              background:'var(--card2)', borderRadius:16,
              border:'1px solid var(--border)',
            }}>
              <img
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${p.renter?.fullName}&backgroundColor=ff6b35`}
                alt="renter"
                style={{ width:52, height:52, borderRadius:'50%', border:'2px solid var(--accent)' }}
              />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:16 }}>{p.renter?.fullName}</div>
                <div style={{ fontSize:13, color:'var(--muted)' }}>Verified Renter</div>
                <div style={{ fontSize:13, color:'var(--gold)' }}>★ {p.renter?.trustScore} Trust Score</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:4 }}>MoMo</div>
                <div style={{ fontWeight:700, color:'var(--accent)' }}>
                  {p.renter?.momoNumber || '078XXXXXXX'}
                </div>
              </div>
            </div>

            {/* ── RENTAL CALCULATOR ─────────────── */}
            <div style={{
              background:'var(--card2)', border:'1px solid var(--border)',
              borderRadius:20, padding:28, marginBottom:20,
            }}>
              <div style={{
                fontFamily:'Syne', fontSize:16, fontWeight:700,
                marginBottom:20, display:'flex', alignItems:'center', gap:8,
              }}>
                🧮 Rental Calculator
              </div>

              {/* Days selector */}
              <div style={{ marginBottom:20 }}>
                <label style={{
                  display:'block', fontSize:12, fontWeight:700,
                  color:'var(--muted)', marginBottom:10,
                  textTransform:'uppercase', letterSpacing:'0.05em',
                }}>
                  Rental Duration
                </label>
                <div style={{
                  display:'flex', alignItems:'center',
                  background:'var(--card)', border:'1px solid var(--border)',
                  borderRadius:10, overflow:'hidden',
                }}>
                  <button
                    onClick={() => setDays(d => Math.max(1, d - 1))}
                    style={{
                      width:52, height:52, background:'transparent',
                      border:'none', color:'var(--white)',
                      fontSize:22, cursor:'pointer',
                    }}
                  >
                    −
                  </button>
                  <div style={{
                    flex:1, textAlign:'center',
                    fontFamily:'Syne', fontSize:22, fontWeight:700,
                  }}>
                    {days} {days === 1 ? 'day' : 'days'}
                  </div>
                  <button
                    onClick={() => setDays(d => d + 1)}
                    style={{
                      width:52, height:52, background:'transparent',
                      border:'none', color:'var(--white)',
                      fontSize:22, cursor:'pointer',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price breakdown */}
              <div style={{ marginBottom:20 }}>
                {[
                  ['Price per day', `RWF ${Number(p.pricePerDay).toLocaleString()}`],
                  ['Rental days', `× ${days}`],
                  ['Late penalty', `RWF ${Number(p.penaltyRatePerDay || 0).toLocaleString()}/day`],
                ].map(([label, value]) => (
                  <div key={label} style={{
                    display:'flex', justifyContent:'space-between',
                    alignItems:'center', padding:'10px 0',
                    borderBottom:'1px solid var(--border)',
                    fontSize:15,
                  }}>
                    <span style={{ color:'var(--muted)' }}>{label}</span>
                    <span style={{ fontWeight:600 }}>{value}</span>
                  </div>
                ))}
                <div style={{
                  display:'flex', justifyContent:'space-between',
                  alignItems:'center', paddingTop:16,
                }}>
                  <span style={{ fontWeight:700, fontSize:18 }}>Total Cost</span>
                  <span style={{
                    fontFamily:'Syne', fontSize:32, fontWeight:800,
                    background:'var(--grad)',
                    WebkitBackgroundClip:'text',
                    WebkitTextFillColor:'transparent',
                  }}>
                    RWF {totalCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Rent button */}
              {p.isAvailable ? (
                <button
                  className="btn btn-primary btn-full btn-lg"
                  onClick={handleRent}
                  disabled={ordering}
                >
                  {ordering ? '⏳ Processing...' : '🛒 Rent Now — RWF ' + totalCost.toLocaleString()}
                </button>
              ) : (
                <button className="btn btn-ghost btn-full btn-lg" disabled>
                  ❌ Not Available
                </button>
              )}

            </div>

            {/* Info pills */}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              {[
                '✅ Verified Renter',
                '🔒 Secure Payment',
                '⏱️ Live Countdown',
                '🛡️ Dispute Protection',
              ].map(item => (
                <span
                  key={item}
                  style={{
                    fontSize:12, padding:'6px 12px',
                    background:'var(--card2)',
                    border:'1px solid var(--border)',
                    borderRadius:20, color:'var(--muted)',
                  }}
                >
                  {item}
                </span>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}