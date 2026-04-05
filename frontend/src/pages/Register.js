import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Check your email for the OTP 📧');
      navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="orb orb-1" /><div className="orb orb-2" />
      <div className="auth-container content-wrapper animate-slide">
        <div className="auth-logo">
          <span className="auth-logo-icon">🎓</span>
          <span>Campus Hub</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join your campus event platform</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <div className="input-wrap">
              <span className="input-icon">👤</span>
              <input type="text" placeholder="Your full name" value={form.name}
                onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrap">
              <span className="input-icon">✉️</span>
              <input type="email" placeholder="you@university.edu" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
              <button type="button" className="input-toggle" onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>Department <span style={{color:'var(--text-muted)'}}>· optional</span></label>
            <input type="text" placeholder="e.g. Computer Science" value={form.department}
              onChange={e => setForm({...form, department: e.target.value})} />
          </div>
          <div className="form-group">
            <label>I am a</label>
            <div className="role-selector">
              {['student', 'organizer'].map(r => (
                <button key={r} type="button" className={`role-btn ${form.role === r ? 'active' : ''}`}
                  onClick={() => setForm({...form, role: r})}>
                  {r === 'student' ? '🎒' : '📋'} {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{width:'100%',justifyContent:'center'}} disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account...</> : 'Create Account →'}
          </button>
        </form>

        <div className="auth-divider"><span>Already have an account?</span></div>
        <Link to="/login" className="btn-secondary" style={{width:'100%',justifyContent:'center'}}>Sign In</Link>
      </div>

      <style>{`
        .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .auth-container { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 40px; width: 100%; max-width: 440px; }
        .auth-logo { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; margin-bottom: 28px; background: var(--gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .auth-logo-icon { font-size: 28px; -webkit-text-fill-color: initial; }
        .auth-title { font-size: 28px; font-weight: 800; color: var(--text-primary); margin-bottom: 6px; }
        .auth-subtitle { color: var(--text-muted); font-size: 14px; margin-bottom: 32px; }
        .auth-form { display: flex; flex-direction: column; gap: 4px; margin-bottom: 24px; }
        .input-wrap { position: relative; display: flex; align-items: center; }
        .input-wrap input { padding-left: 44px; }
        .input-icon { position: absolute; left: 14px; font-size: 16px; pointer-events: none; }
        .input-toggle { position: absolute; right: 12px; background: none; padding: 4px; font-size: 16px; color: var(--text-muted); }
        .role-selector { display: flex; gap: 10px; }
        .role-btn { flex: 1; padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: transparent; color: var(--text-secondary); font-size: 14px; font-weight: 600; font-family: 'Outfit', sans-serif; transition: all 0.2s; }
        .role-btn:hover { border-color: var(--indigo); color: var(--text-primary); }
        .role-btn.active { background: rgba(99,102,241,0.15); border-color: var(--indigo); color: var(--indigo-light); }
        .auth-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
        .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
        .auth-divider span { color: var(--text-muted); font-size: 13px; white-space: nowrap; }
      `}</style>
    </div>
  );
}
