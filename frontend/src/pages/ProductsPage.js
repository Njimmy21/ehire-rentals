import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const PLACEHOLDER = [
  { productId:1, title:'DJI Mavic 3 Pro Drone', category:'Electronics',
    pricePerDay:25000, location:'Kigali City',
    renter:{ fullName:'Eric Muvunyi', trustScore:'4.9' },
    img:'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&q=80' },
  { productId:2, title:'Canon EOS R5 Camera Kit', category:'Electronics',
    pricePerDay:18000, location:'Nyarugenge',
    renter:{ fullName:'Grace Uwera', trustScore:'5.0' },
    img:'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&q=80' },
  { productId:3, title:'Toyota RAV4 2022', category:'Vehicles',
    pricePerDay:80000, location:'Gasabo',
    renter:{ fullName:'Patrick Nkusi', trustScore:'4.8' },
    img:'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&q=80' },
  { productId:4, title:'Professional Drill Set', category:'Tools',
    pricePerDay:8000, location:'Kicukiro',
    renter:{ fullName:'Alice Mukamana', trustScore:'4.7' },
    img:'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&q=80' },
  { productId:5, title:'Sony 4K Projector', category:'Electronics',
    pricePerDay:15000, location:'Kigali City',
    renter:{ fullName:'David Habimana', trustScore:'4.9' },
    img:'https://images.unsplash.com/photo-1606318313647-430bb47a5c13?w=400&q=80' },
  { productId:6, title:'Mountain Bike Premium', category:'Sports',
    pricePerDay:10000, location:'Remera',
    renter:{ fullName:'Diane Ingabire', trustScore:'4.6' },
    img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80' },
  { productId:7, title:'Generator 5KVA', category:'Tools',
    pricePerDay:20000, location:'Nyamirambo',
    renter:{ fullName:'Jean Bosco', trustScore:'4.8' },
    img:'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400&q=80' },
  { productId:8, title:'Wedding Suit Collection', category:'Clothing',
    pricePerDay:12000, location:'Kigali City',
    renter:{ fullName:'Marie Claire', trustScore:'4.9' },
    img:'https://images.unsplash.com/photo-1594938298603-c8148c4b3e74?w=400&q=80' },
  { productId:9, title:'Modern Sofa Set', category:'Furniture',
    pricePerDay:15000, location:'Gasabo',
    renter:{ fullName:'Robert Niyomugabo', trustScore:'4.7' },
    img:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80' },
];

const CATEGORIES = ['All','Electronics','Vehicles','Tools','Furniture','Sports','Clothing'];

export default function ProductsPage() {
  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [category,  setCategory]  = useState('');
  const [minPrice,  setMinPrice]  = useState('');
  const [maxPrice,  setMaxPrice]  = useState('');
  const [wished,    setWished]    = useState({});
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const cat    = searchParams.get('category') || '';
    const search = searchParams.get('search')   || '';
    setCategory(cat);
    setSearch(search);
    fetchProducts(cat, search);
  }, [searchParams]);

  const fetchProducts = async (cat = '', q = '') => {
    setLoading(true);
    try {
      const params = {};
      if (cat) params.category = cat;
      if (q)   params.search   = q;
      const res = await api.get('/products', { params });
      setProducts(res.data.data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(category, search);
  };

  const display = products.length > 0
    ? products
    : PLACEHOLDER.filter(p =>
        (!category || category === 'All' || p.category === category) &&
        (!search || p.title.toLowerCase().includes(search.toLowerCase()))
      );

  return (
    <div style={{ paddingTop:100, minHeight:'100vh' }}>
      <div className="container">

        {/* Page Header */}
        <div style={{ marginBottom:48, paddingTop:32 }}>
          <div className="section-tag" style={{ marginBottom:12 }}>
            🔍 Browse
          </div>
          <h1 style={{
            fontFamily:'Syne', fontSize:'clamp(32px,4vw,52px)',
            fontWeight:800, marginBottom:12,
          }}>
            All Products
          </h1>
          <p style={{ fontSize:16, color:'var(--muted)' }}>
            {display.length} products available for rent
          </p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:32, alignItems:'start' }}>

          {/* ── SIDEBAR FILTERS ─────────────────── */}
          <div style={{
            background:'var(--card)', border:'1px solid var(--border)',
            borderRadius:'var(--radius-lg)', padding:24,
            position:'sticky', top:100,
          }}>
            <div style={{ fontFamily:'Syne', fontSize:16, fontWeight:700, marginBottom:20 }}>
              🔧 Filters
            </div>

            {/* Search */}
            <div style={{ marginBottom:20 }}>
              <label style={{
                display:'block', fontSize:12, fontWeight:700,
                color:'var(--muted)', marginBottom:8,
                textTransform:'uppercase', letterSpacing:'0.05em',
              }}>
                Search
              </label>
              <form onSubmit={handleSearch}>
                <input
                  placeholder="Search products..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ marginBottom:8 }}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-full btn-sm"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Category */}
            <div style={{ marginBottom:20 }}>
              <label style={{
                display:'block', fontSize:12, fontWeight:700,
                color:'var(--muted)', marginBottom:12,
                textTransform:'uppercase', letterSpacing:'0.05em',
              }}>
                Category
              </label>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    const val = cat === 'All' ? '' : cat;
                    setCategory(val);
                    fetchProducts(val, search);
                  }}
                  style={{
                    display:'flex', alignItems:'center',
                    justifyContent:'space-between',
                    width:'100%', padding:'10px 12px',
                    background: category === (cat==='All'?'':cat)
                      ? 'rgba(255,107,53,0.1)' : 'transparent',
                    border:'none',
                    borderLeft: category === (cat==='All'?'':cat)
                      ? '3px solid var(--accent)' : '3px solid transparent',
                    color: category === (cat==='All'?'':cat)
                      ? 'var(--accent)' : 'var(--muted)',
                    fontSize:14, fontWeight:500,
                    cursor:'pointer', borderRadius:8,
                    marginBottom:4, transition:'all 0.2s',
                    textAlign:'left',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Price Range */}
            <div>
              <label style={{
                display:'block', fontSize:12, fontWeight:700,
                color:'var(--muted)', marginBottom:12,
                textTransform:'uppercase', letterSpacing:'0.05em',
              }}>
                Price Range (RWF/day)
              </label>
              <input
                placeholder="Min price"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                style={{ marginBottom:8 }}
                type="number"
              />
              <input
                placeholder="Max price"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                type="number"
              />
            </div>

          </div>

          {/* ── PRODUCTS GRID ───────────────────── */}
          <div>
            {/* Active filters */}
            {category && (
              <div style={{ display:'flex', gap:8, marginBottom:20 }}>
                <span className="badge badge-orange">
                  {category}
                  <button
                    onClick={() => { setCategory(''); fetchProducts('', search); }}
                    style={{
                      background:'none', border:'none',
                      color:'var(--accent)', cursor:'pointer',
                      marginLeft:4, fontSize:14,
                    }}
                  >
                    ×
                  </button>
                </span>
              </div>
            )}

            {loading ? (
              <div className="grid-3">
                {[...Array(9)].map((_, i) => (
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
            ) : display.length === 0 ? (
              <div style={{ textAlign:'center', padding:'80px 0' }}>
                <div style={{ fontSize:64, marginBottom:16 }}>😔</div>
                <h3 style={{ fontFamily:'Syne', fontSize:24, marginBottom:8 }}>
                  No products found
                </h3>
                <p style={{ color:'var(--muted)' }}>
                  Try a different search or category
                </p>
              </div>
            ) : (
              <div className="grid-3">
                {display.map((p, i) => (
                  <div
                    key={p.productId}
                    className="product-card"
                    style={{ animation:`fadeUp 0.5s ${i*0.06}s ease both` }}
                  >
                    <div className="product-img">
                      <img
                        src={
                          p.img ||
                          (p.images?.[0]
                            ? `http://localhost:5000${p.images[0]}`
                            : 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80')
                        }
                        alt={p.title}
                      />
                      <div className="product-img-overlay" />
                      <button
                        className={`product-wishlist ${wished[p.productId] ? 'active':''}`}
                        onClick={() => setWished(w => ({
                          ...w, [p.productId]: !w[p.productId]
                        }))}
                      >
                        {wished[p.productId] ? '❤️' : '🤍'}
                      </button>
                      <div className="product-category-badge">
                        <span className="badge badge-blue">{p.category}</span>
                      </div>
                    </div>
                    <div className="product-body">
                      <h3 className="product-title">{p.title}</h3>
                      <div className="product-location">
                        📍 {p.location}
                      </div>
                      <div className="product-renter">
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${p.renter?.fullName}&backgroundColor=ff6b35`}
                          alt="renter"
                          className="product-renter-avatar"
                        />
                        <div>
                          <div className="product-renter-name">
                            {p.renter?.fullName}
                          </div>
                          <div className="product-renter-score">
                            ★ {p.renter?.trustScore}
                          </div>
                        </div>
                      </div>
                      <div className="product-footer">
                        <div className="product-price">
                          RWF {Number(p.pricePerDay).toLocaleString()}
                          <span> / day</span>
                        </div>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate(`/products/${p.productId}`)}
                        >
                          Rent Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}