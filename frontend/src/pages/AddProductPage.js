import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function AddProductPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images,  setImages]  = useState([]);
  const [preview, setPreview] = useState([]);
  const [form, setForm] = useState({
    title:            '',
    description:      '',
    category:         '',
    pricePerDay:      '',
    penaltyRatePerDay:'',
    location:         '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImages(files);
    // Create preview URLs
    const previews = files.map(f => URL.createObjectURL(f));
    setPreview(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.category || !form.pricePerDay) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        formData.append(key, form[key]);
      });
      images.forEach(img => formData.append('images', img));

      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Product listed successfully! 🎉');
      navigate('/renter/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--black)' }}>
      <div style={{
        maxWidth:800, margin:'0 auto', padding:'48px 28px',
      }}>

        {/* Header */}
        <div style={{ marginBottom:40 }}>
          <button
            onClick={() => navigate('/renter/dashboard')}
            style={{
              background:'none', border:'none',
              color:'var(--muted)', cursor:'pointer',
              fontSize:14, display:'flex',
              alignItems:'center', gap:8, marginBottom:24,
            }}
          >
            ← Back to Dashboard
          </button>
          <div className="section-tag" style={{ marginBottom:12 }}>
            ➕ New Listing
          </div>
          <h1 style={{
            fontFamily:'Syne', fontSize:36,
            fontWeight:800, marginBottom:8,
          }}>
            List a Product
          </h1>
          <p style={{ fontSize:16, color:'var(--muted)' }}>
            Fill in the details below to start earning from your product
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{
            background:'var(--card)',
            border:'1px solid var(--border)',
            borderRadius:24, padding:36,
            marginBottom:24,
          }}>

            <div style={{
              fontFamily:'Syne', fontSize:18,
              fontWeight:700, marginBottom:24,
              paddingBottom:16,
              borderBottom:'1px solid var(--border)',
            }}>
              📋 Basic Information
            </div>

            {/* Title */}
            <div className="input-wrap">
              <label>Product Title *</label>
              <input
                name="title"
                placeholder="e.g. DJI Mavic 3 Pro Drone"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="input-wrap">
              <label>Description *</label>
              <textarea
                name="description"
                placeholder="Describe your product in detail. Include condition, what's included, and any important notes..."
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            {/* Category + Location */}
            <div className="grid-2">
              <div className="input-wrap">
                <label>Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Vehicles">Vehicles</option>
                  <option value="Tools">Tools</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Sports">Sports</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="input-wrap">
                <label>Location *</label>
                <input
                  name="location"
                  placeholder="e.g. Kigali City, Gasabo"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

          </div>

          {/* Pricing */}
          <div style={{
            background:'var(--card)',
            border:'1px solid var(--border)',
            borderRadius:24, padding:36,
            marginBottom:24,
          }}>
            <div style={{
              fontFamily:'Syne', fontSize:18,
              fontWeight:700, marginBottom:24,
              paddingBottom:16,
              borderBottom:'1px solid var(--border)',
            }}>
              💰 Pricing
            </div>

            <div className="grid-2">
              <div className="input-wrap">
                <label>Price Per Day (RWF) *</label>
                <input
                  type="number"
                  name="pricePerDay"
                  placeholder="e.g. 25000"
                  value={form.pricePerDay}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>
              <div className="input-wrap">
                <label>Late Penalty Per Day (RWF)</label>
                <input
                  type="number"
                  name="penaltyRatePerDay"
                  placeholder="e.g. 5000"
                  value={form.penaltyRatePerDay}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            </div>

            {/* Price preview */}
            {form.pricePerDay && (
              <div style={{
                background:'rgba(255,107,53,0.06)',
                border:'1px solid rgba(255,107,53,0.15)',
                borderRadius:12, padding:16,
                display:'flex', gap:32,
              }}>
                {[
                  ['1 day',  form.pricePerDay],
                  ['3 days', form.pricePerDay * 3],
                  ['7 days', form.pricePerDay * 7],
                  ['30 days',form.pricePerDay * 30],
                ].map(([label, amount]) => (
                  <div key={label}>
                    <div style={{ fontSize:12, color:'var(--muted)', marginBottom:4 }}>
                      {label}
                    </div>
                    <div style={{
                      fontFamily:'Syne', fontWeight:700,
                      fontSize:16, color:'var(--accent)',
                    }}>
                      RWF {Number(amount).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Images */}
          <div style={{
            background:'var(--card)',
            border:'1px solid var(--border)',
            borderRadius:24, padding:36,
            marginBottom:32,
          }}>
            <div style={{
              fontFamily:'Syne', fontSize:18,
              fontWeight:700, marginBottom:24,
              paddingBottom:16,
              borderBottom:'1px solid var(--border)',
            }}>
              📸 Product Images
            </div>

            {/* Upload area */}
            <label style={{
              display:'block',
              border:'2px dashed var(--border-h)',
              borderRadius:16, padding:40,
              textAlign:'center', cursor:'pointer',
              transition:'all 0.2s', marginBottom:16,
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor='var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor='var(--border-h)'}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImages}
                style={{ display:'none' }}
              />
              <div style={{ fontSize:40, marginBottom:12 }}>📸</div>
              <div style={{
                fontFamily:'Syne', fontWeight:700,
                fontSize:16, marginBottom:8,
              }}>
                Click to upload images
              </div>
              <div style={{ fontSize:14, color:'var(--muted)' }}>
                Maximum 5 images · JPG, PNG, WEBP · Max 5MB each
              </div>
            </label>

            {/* Image previews */}
            {preview.length > 0 && (
              <div style={{
                display:'grid',
                gridTemplateColumns:'repeat(5,1fr)',
                gap:10,
              }}>
                {preview.map((src, i) => (
                  <div key={i} style={{
                    aspectRatio:'1', borderRadius:12,
                    overflow:'hidden',
                    border:'2px solid var(--accent)',
                  }}>
                    <img
                      src={src}
                      alt=""
                      style={{ width:'100%', height:'100%', objectFit:'cover' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div style={{ display:'flex', gap:16 }}>
            <button
              type="button"
              className="btn btn-ghost btn-lg"
              onClick={() => navigate('/renter/dashboard')}
              style={{ flex:1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ flex:2 }}
            >
              {loading
                ? '⏳ Publishing...'
                : '🚀 Publish Listing'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}