import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">

          {/* Brand */}
          <div>
            <div className="footer-brand">
              E-<span>HIRE</span>
            </div>
            <p className="footer-desc">
              Rwanda's smartest rental marketplace. Connect with trusted
              renters, pay via MoMo, and track everything in real time.
            </p>
            <div className="footer-social">
              <a href="#" className="social-btn">𝕏</a>
              <a href="#" className="social-btn">in</a>
              <a href="#" className="social-btn">▶</a>
              <a href="#" className="social-btn">📘</a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <div className="footer-heading">Platform</div>
            <ul className="footer-links">
              <li><Link to="/products">Browse Products</Link></li>
              <li><Link to="/register">Become a Renter</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <div className="footer-heading">Categories</div>
            <ul className="footer-links">
              <li><Link to="/products?category=Electronics">Electronics</Link></li>
              <li><Link to="/products?category=Vehicles">Vehicles</Link></li>
              <li><Link to="/products?category=Tools">Tools</Link></li>
              <li><Link to="/products?category=Furniture">Furniture</Link></li>
              <li><Link to="/products?category=Sports">Sports</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <div className="footer-heading">Support</div>
            <ul className="footer-links">
              <li><a href="#">How It Works</a></li>
              <li><a href="#">MoMo Payments</a></li>
              <li><a href="#">Dispute Center</a></li>
              <li><a href="#">Contact Us</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <div className="footer-copy">
            © 2025 E-HIRE Rentals Ltd. — Kigali, Rwanda. All rights reserved.
          </div>
          <div style={{ display:'flex', gap:24 }}>
            <a href="#" style={{ fontSize:13, color:'var(--muted)' }}>Privacy Policy</a>
            <a href="#" style={{ fontSize:13, color:'var(--muted)' }}>Terms of Service</a>
          </div>
        </div>

      </div>
    </footer>
  );
}