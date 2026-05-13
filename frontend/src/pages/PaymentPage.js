import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function PaymentPage() {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const [order,    setOrder]   = useState(null);
  const [loading,  setLoading] = useState(true);
  const [form,     setForm]    = useState({ momoNumber:'', payerName:'' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/rentals/my-orders`);
        const found = res.data.data?.find(
          o => o.orderId === parseInt(orderId)
        );
        setOrder(found);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.momoNumber || !form.payerName) {
      toast.error('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/rentals/${orderId}/payment-proof`, form);
      toast.success('Payment proof submitted! Waiting for renter confirmation 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit proof');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop:120, minHeight:'100vh' }}>
        <div className="container">
          <div style={{ maxWidth:560, margin:'0 auto' }}>
            <div className="skeleton" style={{ height:400, borderRadius:24 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop:100, minHeight:'100vh', paddingBottom:80 }}>
      <div className="container">
        <div style={{ maxWidth:560, margin:'0 auto', paddingTop:32 }}>

          {/* Header */}
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <div style={{ fontSize:56, marginBottom:16 }}>💳</div>
            <h1 style={{
              fontFamily:'Syne', fontSize:32, fontWeight:800, marginBottom:8,
            }}>
              Complete Payment
            </h1>
            <p style={{ fontSize:16, color:'var(--muted)' }}>
              Send payment via MTN MoMo Rwanda then submit proof below
            </p>
          </div>

          {/* Order Summary */}
          {order && (
            <div style={{
              background:'var(--card)', border:'1px solid var(--border)',
              borderRadius:20, padding:24, marginBottom:24,
            }}>
              <div style={{
                fontFamily:'Syne', fontSize:15, fontWeight:700,
                marginBottom:16, color:'var(--muted)',
                textTransform:'uppercase', letterSpacing:'0.05em',
              }}>
                Order Summary
              </div>
              {[
                ['Order ID',      `#${order.orderId}`],
                ['Rental Days',   `${order.rentalDays} days`],
                ['Total Amount',  `RWF ${Number(order.totalCost).toLocaleString()}`],
              ].map(([label, value]) => (
                <div key={label} style={{
                  display:'flex', justifyContent:'space-between',
                  padding:'10px 0', borderBottom:'1px solid var(--border)',
                  fontSize:15,
                }}>
                  <span style={{ color:'var(--muted)' }}>{label}</span>
                  <span style={{ fontWeight:700 }}>{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* MoMo Display */}
          <div style={{
            background:'linear-gradient(135deg,#FFCD02,#FF8200)',
            borderRadius:20, padding:32,
            textAlign:'center', marginBottom:28,
          }}>
            <div style={{
              fontSize:13, fontWeight:700,
              color:'rgba(0,0,0,0.6)', marginBottom:8,
              textTransform:'uppercase', letterSpacing:'0.1em',
            }}>
              MTN MoMo Rwanda
            </div>
            <div style={{
              fontFamily:'Syne', fontSize:40, fontWeight:800,
              color:'#000', letterSpacing:'0.08em', marginBottom:8,
            }}>
              {order?.product?.renter?.momoNumber || '0781234567'}
            </div>
            <div style={{ fontSize:14, color:'rgba(0,0,0,0.6)' }}>
              Send exactly{' '}
              <strong>
                RWF {order ? Number(order.totalCost).toLocaleString() : '0'}
              </strong>{' '}
              to this number
            </div>
          </div>

          {/* Steps */}
          <div style={{
            background:'var(--card)', border:'1px solid var(--border)',
            borderRadius:20, padding:24, marginBottom:28,
          }}>
            <div style={{
              fontFamily:'Syne', fontSize:15, fontWeight:700,
              marginBottom:20,
            }}>
              📱 How to Pay
            </div>
            {[
              'Dial *182# on your MTN line',
              'Select "Transfer Money" → "Mobile Money"',
              `Enter number: ${order?.product?.renter?.momoNumber || '0781234567'}`,
              `Enter amount: RWF ${order ? Number(order.totalCost).toLocaleString() : '0'}`,
              'Enter your PIN and confirm',
              'Copy your transaction details below',
            ].map((step, i) => (
              <div key={i} style={{
                display:'flex', gap:16,
                marginBottom:16, alignItems:'flex-start',
              }}>
                <div style={{
                  width:28, height:28, borderRadius:'50%',
                  background:'var(--grad)', display:'flex',
                  alignItems:'center', justifyContent:'center',
                  fontSize:13, fontWeight:700, flexShrink:0,
                  marginTop:2, color:'white',
                }}>
                  {i + 1}
                </div>
                <div style={{ fontSize:15, color:'var(--off)', lineHeight:1.6 }}>
                  {step}
                </div>
              </div>
            ))}
          </div>

          {/* Proof Form */}
          <div style={{
            background:'var(--card)', border:'1px solid var(--border)',
            borderRadius:20, padding:28,
          }}>
            <div style={{
              fontFamily:'Syne', fontSize:16, fontWeight:700,
              marginBottom:20,
            }}>
              ✅ Submit Payment Proof
            </div>

            <form onSubmit={handleSubmit}>

              <div className="input-wrap">
                <label>Your MoMo Number Used to Pay</label>
                <input
                  type="tel"
                  placeholder="07X XXX XXXX"
                  value={form.momoNumber}
                  onChange={e => setForm({ ...form, momoNumber: e.target.value })}
                  required
                />
              </div>

              <div className="input-wrap">
                <label>Full Name on MoMo Account</label>
                <input
                  type="text"
                  placeholder="Your full name as registered on MoMo"
                  value={form.payerName}
                  onChange={e => setForm({ ...form, payerName: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success btn-full btn-lg"
                disabled={submitting}
              >
                {submitting
                  ? '⏳ Submitting...'
                  : '✅ Submit Payment Proof'}
              </button>

            </form>

            <p style={{
              marginTop:16, fontSize:13,
              color:'var(--muted)', textAlign:'center',
            }}>
              The renter will verify your payment and confirm within minutes.
              You will receive an email notification once confirmed.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}