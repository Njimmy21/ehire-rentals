import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function RegisterPage() {
  const [role, setRole] = useState('CUSTOMER');
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '',
    password: '', momoNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { ...form, role });
      toast.success('Account created! Check your email for the OTP code 📧');
      navigate('/verify-otp', { state: { email: form.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />

      <div className="auth-card" style={{ maxWidth:520 }}>

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <Link to="/" style={{
            fontFamily:'Syne', fontSize:28, fontWeight:800,
            background:'var(--grad)',
            WebkitBackgroundClip:'text',
            WebkitTextFillColor:'transparent',
          }}>
            E-HIRE
          </Link>
        </div>

        <h1 className="auth-title">Create Account</h1>
        <p className="auth-sub">Join thousands of users on E-HIRE</p>

        {/* Role Selection */}
        <div className="role-select">
          <button
            type="button"
            className={`role-card ${role === 'CUSTOMER' ? 'active' : ''}`}
            onClick={() => setRole('CUSTOMER')}
          >
            <div className="role-card-icon">🛍️</div>
            <div className="role-card-title">Customer</div>
            <div className="role-card-desc">I want to rent products</div>
          </button>
          <button
            type="button"
            className={`role-card ${role === 'RENTER' ? 'active' : ''}`}
            onClick={() => setRole('RENTER')}
          >
            <div className="role-card-icon">🏪</div>
            <div className="role-card-title">Renter</div>
            <div className="role-card-desc">I want to list products</div>
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="input-wrap">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="John Doe"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-wrap">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-wrap">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="07X XXX XXXX"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          {/* MoMo number only for renters */}
          {role === 'RENTER' && (
            <div className="input-wrap">
              <label>MoMo Rwanda Number (for receiving payments)</label>
              <input
                type="tel"
                name="momoNumber"
                placeholder="07X XXX XXXX"
                value={form.momoNumber}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="input-wrap">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? '⏳ Creating account...' : '🚀 Create Account'}
          </button>

        </form>

        <div className="auth-divider">
          <span>Already have an account?</span>
        </div>

        <Link to="/login" className="btn btn-outline btn-full">
          Sign In →
        </Link>

      </div>
    </div>
  );
}