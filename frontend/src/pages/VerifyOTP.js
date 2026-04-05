import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function VerifyOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef([]);
  const { verifyOTP, resendOTP } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') || '';

  useEffect(() => {
    inputRefs.current[0]?.focus();
    const timer = setInterval(() => setCountdown(c => c > 0 ? c - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleInput = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[i] = val.slice(-1);
    setOtp(newOtp);
    if (val && i < 5) inputRefs.current[i + 1]?.focus();
    if (newOtp.every(d => d) && newOtp.join('').length === 6) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputRefs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      setOtp(text.split(''));
      handleVerify(text);
    }
  };

  const handleVerify = async (code) => {
    setLoading(true);
    try {
      const data = await verifyOTP(email, code);
      toast.success('Email verified! Welcome to Campus Hub 🎉');
      navigate(data.user.role === 'organizer' ? '/organizer/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendOTP(email);
      toast.success('OTP resent! Check your email 📧');
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="orb orb-1" /><div className="orb orb-2" />
      <div className="auth-container content-wrapper animate-slide">
        <div className="otp-icon">📬</div>
        <h1 className="auth-title">Verify your email</h1>
        <p className="auth-subtitle">We sent a 6-digit code to</p>
        <p className="otp-email">{email}</p>

        <div className="otp-boxes" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input key={i} ref={el => inputRefs.current[i] = el}
              className={`otp-box ${digit ? 'filled' : ''}`}
              type="text" inputMode="numeric" maxLength={1} value={digit}
              onChange={e => handleInput(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              disabled={loading}
            />
          ))}
        </div>

        {loading && (
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,color:'var(--indigo-light)',padding:'16px 0'}}>
            <span className="spinner" style={{borderTopColor:'var(--indigo)'}} /> Verifying...
          </div>
        )}

        <div className="otp-resend">
          {countdown > 0 ? (
            <p>Resend code in <span style={{color:'var(--indigo-light)',fontWeight:600}}>{countdown}s</span></p>
          ) : (
            <button className="btn-secondary btn-sm" onClick={handleResend} disabled={resending}>
              {resending ? 'Sending...' : '↺ Resend Code'}
            </button>
          )}
        </div>

        <button className="btn-primary" style={{width:'100%',justifyContent:'center',marginTop:8}}
          onClick={() => handleVerify(otp.join(''))}
          disabled={otp.join('').length !== 6 || loading}>
          Verify Email ✓
        </button>
      </div>

      <style>{`
        .auth-page { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; }
        .auth-container { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius-lg); padding:40px; width:100%; max-width:440px; text-align:center; }
        .otp-icon { font-size:48px; margin-bottom:20px; }
        .auth-title { font-size:28px; font-weight:800; color:var(--text-primary); margin-bottom:6px; }
        .auth-subtitle { color:var(--text-muted); font-size:14px; margin-bottom:4px; }
        .otp-email { color:var(--indigo-light); font-weight:600; font-size:15px; margin-bottom:32px; }
        .otp-boxes { display:flex; gap:10px; justify-content:center; margin-bottom:24px; }
        .otp-box { width:52px; height:60px; text-align:center; font-size:24px; font-weight:700; border-radius:10px; transition:all 0.2s; padding:0; }
        .otp-box.filled { border-color:var(--indigo); color:var(--indigo-light); background:rgba(99,102,241,0.12); }
        .otp-resend { margin-bottom:20px; color:var(--text-muted); font-size:14px; }
      `}</style>
    </div>
  );
}
