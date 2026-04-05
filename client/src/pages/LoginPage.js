import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '', role: 'student' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/login', form);
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      if (err.response?.status === 403) {
        toast.error('Please verify your email first');
        navigate('/verify-otp', { state: { userId: err.response.data.userId, email: form.email } });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Ambient background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.grid} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}><Zap size={22} color="#fff" /></div>
          <span style={styles.logoText}>CampusHub</span>
        </div>

        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Sign in to your account to continue</p>
        
        {/* Role Toggle */}
        <div style={styles.roleToggle}>
          {['student', 'organizer'].map(r => (
            <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
              style={{ ...styles.roleBtn, ...(form.role === r ? styles.roleBtnActive : {}) }}>
              {r === 'student' ? '🎓 Student' : '📋 Organizer'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Email address</label>
            <div style={styles.inputWrap}>
              <Mail size={16} color="#505078" style={styles.inputIcon} />
              <input
                type="email"
                placeholder="you@university.edu"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                style={styles.input}
                onFocus={e => e.target.parentNode.style.borderColor = '#6c47ff'}
                onBlur={e => e.target.parentNode.style.borderColor = '#1e1e38'}
                required
              />
            </div>
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrap}>
              <Lock size={16} color="#505078" style={styles.inputIcon} />
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={{ ...styles.input, paddingRight: 44 }}
                onFocus={e => e.target.parentNode.style.borderColor = '#6c47ff'}
                onBlur={e => e.target.parentNode.style.borderColor = '#1e1e38'}
                required
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? <div style={styles.spinner} /> : (
              <><span>Sign in</span><ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <p style={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#070711',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  blob1: {
    position: 'absolute', top: '-15%', left: '-10%',
    width: 600, height: 600, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(108,71,255,0.15) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute', bottom: '-15%', right: '-10%',
    width: 500, height: 500, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,212,255,0.1) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(rgba(108,71,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(108,71,255,0.03) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
    pointerEvents: 'none',
  },
  card: {
    background: '#0f0f1c',
    border: '1px solid #1e1e38',
    borderRadius: 20,
    padding: '44px 40px',
    width: '100%',
    maxWidth: 420,
    position: 'relative',
    zIndex: 1,
    boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
    animation: 'fadeUp 0.5s ease forwards',
  },
  logoWrap: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32,
  },
  logoIcon: {
    width: 36, height: 36, borderRadius: 10,
    background: 'linear-gradient(135deg, #6c47ff, #00d4ff)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700, fontSize: 18, color: '#f0f0ff',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 28, fontWeight: 800, color: '#f0f0ff', marginBottom: 8,
  },
  subtitle: { color: '#9090bb', fontSize: 14, marginBottom: 24 },
  roleToggle: { display: 'flex', gap: 8, marginBottom: 24, background: '#14142a', padding: 4, borderRadius: 10 },
  roleBtn: { flex: 1, padding: '9px 12px', border: 'none', borderRadius: 8, background: 'transparent', color: '#9090bb', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' },
  roleBtnActive: { background: '#6c47ff', color: '#fff' },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { color: '#9090bb', fontSize: 13, fontWeight: 500 },
  inputWrap: {
    position: 'relative', display: 'flex', alignItems: 'center',
    background: '#14142a', border: '1px solid #1e1e38',
    borderRadius: 10, transition: 'border-color 0.2s',
  },
  inputIcon: { position: 'absolute', left: 14, pointerEvents: 'none' },
  input: {
    width: '100%', background: 'transparent', border: 'none', outline: 'none',
    color: '#f0f0ff', fontSize: 15, padding: '13px 14px 13px 40px',
    fontFamily: 'DM Sans, sans-serif',
  },
  eyeBtn: {
    position: 'absolute', right: 12, background: 'none', border: 'none',
    cursor: 'pointer', color: '#505078', padding: 4,
    display: 'flex', alignItems: 'center',
  },
  btn: {
    marginTop: 4, padding: '14px 20px',
    background: 'linear-gradient(135deg, #6c47ff, #5038cc)',
    border: 'none', borderRadius: 10, color: '#fff',
    fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15,
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 8, transition: 'opacity 0.2s, transform 0.1s',
  },
  spinner: {
    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  switchText: { marginTop: 24, textAlign: 'center', color: '#505078', fontSize: 14 },
  link: { color: '#6c47ff', fontWeight: 600 },
};
