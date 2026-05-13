import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../services/api';

const STEPS = [
  {
    num: '01', icon: '🔍',
    title: 'Browse & Discover',
    desc: 'Explore thousands of products available for rent across Kigali. Filter by category, price, or location.',
  },
  {
    num: '02', icon: '📅',
    title: 'Book Instantly',
    desc: 'Select your rental duration. Our smart pricing engine calculates your total cost automatically.',
  },
  {
    num: '03', icon: '💳',
    title: 'Pay via MoMo',
    desc: 'Send payment via MTN MoMo Rwanda. Submit your proof and the renter confirms receipt instantly.',
  },
  {
    num: '04', icon: '⏱️',
    title: 'Track Your Rental',
    desc: 'A live countdown timer starts the moment you confirm item receipt. Return on time or extend!',
  },
];

const TESTIMONIALS = [
  {
    text: "E-HIRE changed how I manage my extra equipment. I listed my drone and earned RWF 180,000 in the first month alone.",
    name: 'Iradukunda Eric',
    role: 'Equipment Renter, Kigali',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    stars: 5,
  },
  {
    text: "The MoMo payment flow is so smooth. I rented a camera for my shoot, paid in 30 seconds, and the countdown kept me on track.",
    name: 'Uwamahoro Grace',
    role: 'Photographer, Kigali',
    img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
    stars: 5,
  },
  {
    text: "As a student, buying equipment is impossible. E-HIRE lets me rent exactly what I need for exactly as long as I need it.",
    name: 'Nshimiyimana Jules',
    role: 'Engineering Student, AUCA',
    img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
    stars: 5,
  },
];

const PLACEHOLDER_PRODUCTS = [
  { productId:1, title:'DJI Mavic 3 Pro Drone', category:'Electronics', pricePerDay:25000, location:'Kigali City',
    images:[], renter:{ fullName:'Eric Muvunyi', trustScore:'4.9' },
    img:'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&q=80' },
  { productId:2, title:'Canon EOS R5 Camera Kit', category:'Electronics', pricePerDay:18000, location:'Nyarugenge',
    images:[], renter:{ fullName:'Grace Uwera', trustScore:'5.0' },
    img:'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&q=80' },
  { productId:3, title:'Toyota RAV4 2022', category:'Vehicles', pricePerDay:80000, location:'Gasabo',
    images:[], renter:{ fullName:'Patrick Nkusi', trustScore:'4.8' },
    img:'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&q=80' },
  { productId:4, title:'Professional Drill Set', category:'Tools', pricePerDay:8000, location:'Kicukiro',
    images:[], renter:{ fullName:'Alice Mukamana', trustScore:'4.7' },
    img:'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&q=80' },
  { productId:5, title:'Sony 4K Projector', category:'Electronics', pricePerDay:15000, location:'Kigali City',
    images:[], renter:{ fullName:'David Habimana', trustScore:'4.9' },
    img:'https://images.unsplash.com/photo-1606318313647-430bb47a5c13?w=400&q=80' },
  { productId:6, title:'Mountain Bike Premium', category:'Sports', pricePerDay:10000, location:'Remera',
    images:[], renter:{ fullName:'Diane Ingabire', trustScore:'4.6' },
    img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80' },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/products');
        setProducts(res.data.data?.slice(0, 6) || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?search=${search}&category=${category}`);
  };

  const displayProducts = products.length > 0 ? products : PLACEHOLDER_PRODUCTS;

  return (
    <div>

      {/* ── HERO ─────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="container">
          <div className="hero-content">

            <div className="hero-tag">
              🇷🇼 &nbsp; Rwanda's #1 Rental Platform
            </div>

            <h1 className="hero-title">
              Rent Anything.
              <span className="highlight">Anywhere.</span>
              Anytime.
            </h1>

            <p className="hero-sub">
              Connect with trusted renters across Kigali. Browse thousands
              of products, pay securely via MoMo Rwanda, and track your
              rental with a live countdown timer.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                🔍 &nbsp; Browse Products
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg">
                💰 &nbsp; Start Earning
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-num">12K+</div>
                <div className="hero-stat-label">Active Products</div>
              </div>
              <div>
                <div className="hero-stat-num">4.9★</div>
                <div className="hero-stat-label">Average Rating</div>
              </div>
              <div>
                <div className="hero-stat-num">98%</div>
                <div className="hero-stat-label">On-Time Returns</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── TICKER ───────────────────────────────── */}
      <div className="ticker">
        <div className="ticker-inner">
          {[...Array(2)].map((_, i) =>
            ['Electronics 💻','Vehicles 🚗','Tools 🔧','Cameras 📸',
             'Furniture 🛋️','Sports Gear ⚽','Drones 🚁','Projectors 📽️',
             'Generators ⚡','Clothing 👔'].map((item, j) => (
              <div key={`${i}-${j}`} className="ticker-item">
                <span>{item}</span>
                <div className="ticker-dot" />
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── SEARCH ───────────────────────────────── */}
      <section className="section-sm">
        <div className="container">
          <form className="search-hero" onSubmit={handleSearch}>
            <span style={{ fontSize:20, padding:'0 8px' }}>🔍</span>
            <input
              placeholder="Search for a product, category..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="search-divider" />
            <select
              className="search-select"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Vehicles">Vehicles</option>
              <option value="Tools">Tools</option>
              <option value="Furniture">Furniture</option>
              <option value="Sports">Sports</option>
              <option value="Clothing">Clothing</option>
            </select>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ borderRadius:10 }}
            >
              Search
            </button>
          </form>

          {/* Filter tabs */}
          <div className="filter-tabs" style={{ justifyContent:'center' }}>
            {['All','Electronics','Vehicles','Tools','Furniture','Sports','Clothing'].map(cat => (
              <button
                key={cat}
                className={`filter-tab ${category === (cat==='All'?'':cat) ? 'active':''}`}
                onClick={() => {
                  const val = cat === 'All' ? '' : cat;
                  setCategory(val);
                  navigate(`/products?category=${val}`);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────── */}
      <section className="section" style={{ paddingTop:0 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">🔥 Featured</div>
            <h2 className="section-title">Trending Right Now</h2>
            <p className="section-sub">
              The most popular rentals on E-HIRE this week.
            </p>
          </div>

          {loading ? (
            <div className="grid-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ borderRadius:24, overflow:'hidden' }}>
                  <div className="skeleton" style={{ height:220 }} />
                  <div style={{ padding:20, background:'var(--card)' }}>
                    <div className="skeleton" style={{ height:20, marginBottom:12 }} />
                    <div className="skeleton" style={{ height:14, width:'60%', marginBottom:20 }} />
                    <div className="skeleton" style={{ height:40 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {displayProducts.map((p, i) => (
                <div
                  key={p.productId}
                  style={{ animation:`fadeUp 0.5s ${i*0.08}s ease both` }}
                >
                  <PlaceholderCard product={p} />
                </div>
              ))}
            </div>
          )}

          <div style={{ textAlign:'center', marginTop:48 }}>
            <Link to="/products" className="btn btn-outline btn-lg">
              View All Products →
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────── */}
      <section
        className="section"
        style={{ background:'var(--dark)', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)' }}
      >
        <div className="container">
          <div className="section-header">
            <div className="section-tag">⚡ Simple Process</div>
            <h2 className="section-title">How E-HIRE Works</h2>
            <p className="section-sub">
              From browsing to countdown timer in 4 simple steps.
            </p>
          </div>
          <div className="grid-4">
            {STEPS.map((step, i) => (
              <div key={i} className="step-card">
                <div className="step-num">{step.num}</div>
                <div
                  className="step-icon"
                  style={{ background:`rgba(255,107,53,${0.1 + i*0.03})` }}
                >
                  {step.icon}
                </div>
                <div className="step-title">{step.title}</div>
                <div className="step-desc">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────── */}
      <section style={{ padding:'80px 0' }}>
        <div className="container">
          <div style={{
            background:'linear-gradient(135deg,#1a1f2e 0%,#0e1117 100%)',
            border:'1px solid var(--border)',
            borderRadius:32, padding:'72px 64px',
            display:'grid', gridTemplateColumns:'1fr auto',
            gap:48, alignItems:'center', position:'relative', overflow:'hidden',
          }}>
            <div style={{
              position:'absolute', right:-100, top:-100,
              width:400, height:400,
              background:'radial-gradient(circle,rgba(255,107,53,0.12) 0%,transparent 70%)',
              borderRadius:'50%',
            }} />
            <div style={{ position:'relative' }}>
              <div className="section-tag" style={{ marginBottom:20 }}>
                💰 For Renters
              </div>
              <h2 style={{
                fontFamily:'Syne', fontSize:'clamp(28px,3vw,44px)',
                fontWeight:800, marginBottom:16,
              }}>
                Turn Idle Assets Into<br />
                <span style={{
                  background:'var(--grad)',
                  WebkitBackgroundClip:'text',
                  WebkitTextFillColor:'transparent',
                }}>
                  Monthly Income
                </span>
              </h2>
              <p style={{ fontSize:17, color:'var(--muted)', lineHeight:1.7, maxWidth:480 }}>
                List your equipment, vehicles, tools, or anything you own.
                Set your price. Earn every day it's rented out.
              </p>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:16, position:'relative' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                🚀 &nbsp; Start Listing Free
              </Link>
              <Link to="/products" className="btn btn-outline">
                See How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────── */}
      <section
        className="section"
        style={{ background:'var(--dark)', borderTop:'1px solid var(--border)' }}
      >
        <div className="container">
          <div className="section-header">
            <div className="section-tag">⭐ Reviews</div>
            <h2 className="section-title">What People Say</h2>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="testimonial-card">
                <div className="testimonial-stars">
                  {[...Array(t.stars)].map((_, j) => <span key={j}>★</span>)}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <img src={t.img} alt={t.name} className="testimonial-avatar" />
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

// Placeholder card that uses Unsplash images
function PlaceholderCard({ product }) {
  const [wished, setWished] = useState(false);
  const navigate = useNavigate();
  const img = product.img ||
    (product.images?.[0]
      ? `http://localhost:5000${product.images[0]}`
      : 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80');

  return (
    <div className="product-card">
      <div className="product-img">
        <img src={img} alt={product.title} />
        <div className="product-img-overlay" />
        <button
          className={`product-wishlist ${wished ? 'active':''}`}
          onClick={() => setWished(!wished)}
        >
          {wished ? '❤️' : '🤍'}
        </button>
        <div className="product-category-badge">
          <span className="badge badge-blue">{product.category}</span>
        </div>
      </div>
      <div className="product-body">
        <h3 className="product-title">{product.title}</h3>
        <div className="product-location">📍 {product.location}</div>
        <div className="product-renter">
          <img
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${product.renter?.fullName}&backgroundColor=ff6b35`}
            alt="renter"
            className="product-renter-avatar"
          />
          <div>
            <div className="product-renter-name">{product.renter?.fullName}</div>
            <div className="product-renter-score">★ {product.renter?.trustScore}</div>
          </div>
        </div>
        <div className="product-footer">
          <div className="product-price">
            RWF {Number(product.pricePerDay).toLocaleString()}
            <span> / day</span>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate(`/products/${product.productId}`)}
          >
            Rent Now
          </button>
        </div>
      </div>
    </div>
  );
}