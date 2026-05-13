import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const [wished, setWished] = useState(false);
  const navigate = useNavigate();

  const imageUrl = product.images?.[0]
    ? `http://localhost:5000${product.images[0]}`
    : `https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80`;

  return (
    <div className="product-card">

      {/* Image */}
      <div className="product-img">
        <img src={imageUrl} alt={product.title} />
        <div className="product-img-overlay" />

        {/* Wishlist button */}
        <button
          className={`product-wishlist ${wished ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setWished(!wished);
          }}
        >
          {wished ? '❤️' : '🤍'}
        </button>

        {/* Category badge */}
        <div className="product-category-badge">
          <span className="badge badge-blue">{product.category}</span>
        </div>
      </div>

      {/* Body */}
      <div className="product-body">
        <h3 className="product-title">{product.title}</h3>

        <div className="product-location">
          📍 {product.location || 'Kigali, Rwanda'}
        </div>

        {/* Renter info */}
        <div className="product-renter">
          <img
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${product.renter?.fullName || 'User'}&backgroundColor=ff6b35`}
            alt="renter"
            className="product-renter-avatar"
          />
          <div>
            <div className="product-renter-name">
              {product.renter?.fullName || 'Verified Renter'}
            </div>
            <div className="product-renter-score">
              ★ {product.renter?.trustScore || '4.8'}
            </div>
          </div>
        </div>

        {/* Footer */}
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