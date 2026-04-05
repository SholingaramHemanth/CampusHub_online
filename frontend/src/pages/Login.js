import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}! 🎉`);
      navigate(data.user.role === 'organizer' ? '/organizer/dashboard' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      if (err.response?.data?.needsVerification) {
        toast.error('Please verify your email first');
        navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`);
      } else {
        toast.error(msg);
      }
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
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email address</label>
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
              <input type={showPass ? 'text' : 'password'} placeholder="Enter password" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
              <button type="button" className="input-toggle" onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{width:'100%',justifyContent:'center'}} disabled={loading}>
            {loading ? <><span className="spinner" /> Signing in...</> : 'Sign In →'}
          </button>
        </form>

        <div className="auth-divider"><span>New to Campus Hub?</span></div>
        <Link to="/register" className="btn-secondary" style={{width:'100%',justifyContent:'center'}}>Create an account</Link>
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
        .auth-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
        .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
        .auth-divider span { color: var(--text-muted); font-size: 13px; white-space: nowrap; }
      `}</style>
    </div>
  );
}
