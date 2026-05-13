import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function VerifyOTPPage() {
  const [otp, setOtp]       = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const email = location.state?.email || '';

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // Auto focus next box
    if (value && index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      toast.error('Please enter the full 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email, otp: code });
      login(res.data.token, res.data.data);
      toast.success('Account verified! Welcome to E-HIRE 🎉');
      if (res.data.data.role === 'RENTER') {
        navigate('/renter/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />

      <div className="auth-card" style={{ textAlign:'center' }}>

        {/* Icon */}
        <div style={{ fontSize:56, marginBottom:20 }}>📧</div>

        <h1 className="auth-title">Check Your Email</h1>
        <p className="auth-sub">
          We sent a 6-digit code to<br />
          <strong style={{ color:'var(--accent)' }}>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>

          {/* OTP Boxes */}
          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => refs.current[i] = el}
                className="otp-box"
                type="text"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? '⏳ Verifying...' : '✅ Verify Account'}
          </button>

        </form>

        <p style={{ marginTop:24, fontSize:14, color:'var(--muted)' }}>
          Didn't receive the code?{' '}
          <button
            style={{
              background:'none', border:'none',
              color:'var(--accent)', cursor:'pointer',
              fontSize:14, fontWeight:600,
            }}
            onClick={() => toast('Resend feature coming soon!')}
          >
            Resend OTP
          </button>
        </p>

      </div>
    </div>
  );
}