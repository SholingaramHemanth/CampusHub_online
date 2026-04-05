import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, RefreshCw, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function OTPPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const refs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { userId, email } = location.state || {};

  useEffect(() => {
    if (!userId) { navigate('/register'); return; }
    refs.current[0]?.focus();
    const timer = setInterval(() => setCountdown(c => c > 0 ? c - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, [userId, navigate]);

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
    if (next.every(d => d !== '') && i === 5) {
      verifyOTP(next.join(''));
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      setOtp(text.split(''));
      refs.current[5]?.focus();
      verifyOTP(text);
    }
  };

  const verifyOTP = async (code) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/verify-otp', { userId, otp: code });
      login(res.data.token, res.data.user);
      toast.success('Email verified! Welcome to CampusHub 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    try {
      await API.post('/auth/resend-otp', { userId });
      toast.success('New OTP sent!');
      setCountdown(60);
    } catch (err) {
      toast.error('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.blob1} /><div style={s.blob2} /><div style={s.grid} />
      <div style={s.card}>
        <div style={s.logoWrap}>
          <div style={s.logoIcon}><Zap size={22} color="#fff" /></div>
          <span style={s.logoText}>CampusHub</span>
        </div>

        <div style={s.iconCircle}>
          <Mail size={28} color="#6c47ff" />
        </div>

        <h1 style={s.title}>Check your email</h1>
        <p style={s.subtitle}>
          We sent a 6-digit code to<br />
          <strong style={{ color: '#00d4ff' }}>{email || 'your email'}</strong>
        </p>

        <div style={s.otpRow} onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => refs.current[i] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              style={{
                ...s.otpInput,
                borderColor: digit ? '#6c47ff' : '#1e1e38',
                background: digit ? 'rgba(108,71,255,0.08)' : '#14142a',
                color: digit ? '#fff' : '#9090bb',
                boxShadow: digit ? '0 0 16px rgba(108,71,255,0.2)' : 'none',
              }}
            />
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <div style={s.spinner} />
            <p style={{ color: '#9090bb', fontSize: 13, marginTop: 8 }}>Verifying…</p>
          </div>
        )}

        <div style={s.resendRow}>
          <span style={{ color: '#505078', fontSize: 14 }}>Didn't receive the code?</span>
          <button onClick={handleResend} disabled={countdown > 0 || resending}
            style={{ ...s.resendBtn, opacity: countdown > 0 ? 0.4 : 1 }}>
            <RefreshCw size={13} style={resending ? { animation: 'spin 1s linear infinite' } : {}} />
            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight:'100vh', background:'#070711', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px', position:'relative', overflow:'hidden' },
  blob1: { position:'absolute', top:'-10%', left:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(108,71,255,0.12) 0%, transparent 70%)', pointerEvents:'none' },
  blob2: { position:'absolute', bottom:'-15%', right:'-10%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', pointerEvents:'none' },
  grid: { position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(108,71,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(108,71,255,0.03) 1px, transparent 1px)', backgroundSize:'40px 40px', pointerEvents:'none' },
  card: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:20, padding:'44px 40px', width:'100%', maxWidth:420, position:'relative', zIndex:1, boxShadow:'0 24px 80px rgba(0,0,0,0.6)', textAlign:'center' },
  logoWrap: { display:'flex', alignItems:'center', gap:10, marginBottom:32, justifyContent:'center' },
  logoIcon: { width:36, height:36, borderRadius:10, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center' },
  logoText: { fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:18, color:'#f0f0ff' },
  iconCircle: { width:64, height:64, borderRadius:'50%', background:'rgba(108,71,255,0.1)', border:'1px solid rgba(108,71,255,0.3)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 24px' },
  title: { fontFamily:'Syne, sans-serif', fontSize:26, fontWeight:800, color:'#f0f0ff', marginBottom:10 },
  subtitle: { color:'#9090bb', fontSize:14, lineHeight:1.6, marginBottom:32 },
  otpRow: { display:'flex', gap:10, justifyContent:'center', marginBottom:28 },
  otpInput: { width:52, height:60, border:'2px solid', borderRadius:12, textAlign:'center', fontSize:24, fontWeight:700, outline:'none', transition:'all 0.2s', fontFamily:'DM Sans, sans-serif', cursor:'text' },
  spinner: { width:24, height:24, border:'3px solid rgba(108,71,255,0.3)', borderTopColor:'#6c47ff', borderRadius:'50%', animation:'spin 0.7s linear infinite', margin:'0 auto' },
  resendRow: { display:'flex', flexDirection:'column', alignItems:'center', gap:10 },
  resendBtn: { background:'none', border:'none', color:'#6c47ff', cursor:'pointer', fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:6, fontFamily:'DM Sans, sans-serif', padding:'6px 12px', borderRadius:8, transition:'background 0.2s' },
};
