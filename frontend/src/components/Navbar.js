import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path ? 'active' : '';

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="navbar-inner">

          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-dot" />
            E-<span>HIRE</span>
          </Link>

          {/* Links */}
          <ul className="navbar-links">
            <li><Link to="/" className={isActive('/')}>Home</Link></li>
            <li><Link to="/products" className={isActive('/products')}>Browse</Link></li>
            {user?.role === 'RENTER' && (
              <li>
                <Link to="/renter/dashboard" className={isActive('/renter/dashboard')}>
                  Dashboard
                </Link>
              </li>
            )}
            {user?.role === 'CUSTOMER' && (
              <li>
                <Link to="/dashboard" className={isActive('/dashboard')}>
                  My Rentals
                </Link>
              </li>
            )}
          </ul>

          {/* Actions */}
          <div className="navbar-actions">
            {token ? (
              <>
                <span style={{ fontSize: 14, color: 'var(--muted)' }}>
                  👋 &nbsp;{user?.fullName?.split(' ')[0]}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started →
                </Link>
              </>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}