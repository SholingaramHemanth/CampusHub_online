import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Hash, Building, Zap, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '', studentId: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await API.post('/auth/register', form);
      toast.success('Account created! Check your email for OTP.');
      navigate('/verify-otp', { state: { userId: res.data.userId, email: form.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const focus = (e) => e.target.closest('[data-wrap]').style.borderColor = '#6c47ff';
  const blur = (e) => e.target.closest('[data-wrap]').style.borderColor = '#1e1e38';

  return (
    <div style={styles.page}>
      <div style={styles.blob1} /><div style={styles.blob2} /><div style={styles.grid} />
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}><Zap size={22} color="#fff" /></div>
          <span style={styles.logoText}>CampusHub</span>
        </div>
        <h1 style={styles.title}>Create account</h1>
        <p style={styles.subtitle}>Join your campus event ecosystem</p>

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
          {[
            { key: 'name', icon: <User size={16} />, placeholder: 'Full Name', type: 'text' },
            { key: 'email', icon: <Mail size={16} />, placeholder: 'Email address', type: 'email' },
          ].map(({ key, icon, placeholder, type }) => (
            <div key={key} style={styles.inputWrap} data-wrap="true"
              onFocus={focus} onBlur={blur}>
              <span style={styles.icon}>{icon}</span>
              <input type={type} placeholder={placeholder} value={form[key]}
                onChange={set(key)} style={styles.input} required />
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: form.role === 'student' ? '1fr 1fr' : '1fr', gap: 12 }}>
            <div style={styles.inputWrap} data-wrap="true" onFocus={focus} onBlur={blur}>
              <span style={styles.icon}><Building size={16} /></span>
              <input type="text" placeholder="Department" value={form.department}
                onChange={set('department')} style={styles.input} />
            </div>
            {form.role === 'student' && (
              <div style={styles.inputWrap} data-wrap="true" onFocus={focus} onBlur={blur}>
                <span style={styles.icon}><Hash size={16} /></span>
                <input type="text" placeholder="Student ID" value={form.studentId}
                  onChange={set('studentId')} style={styles.input} />
              </div>
            )}
          </div>

          <div style={{ ...styles.inputWrap, position: 'relative' }} data-wrap="true" onFocus={focus} onBlur={blur}>
            <span style={styles.icon}><Lock size={16} /></span>
            <input type={showPw ? 'text' : 'password'} placeholder="Password (min 6 chars)"
              value={form.password} onChange={set('password')}
              style={{ ...styles.input, paddingRight: 44 }} required />
            <button type="button" onClick={() => setShowPw(!showPw)} style={styles.eyeBtn}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button type="submit" style={styles.btn} disabled={loading}
            onMouseOver={e => !loading && (e.target.style.opacity = '0.85')}
            onMouseOut={e => e.target.style.opacity = '1'}>
            {loading ? <div style={styles.spinner} /> : <><span>Create Account</span><ArrowRight size={18} /></>}
          </button>
        </form>

        <p style={styles.switchText}>
          Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:'100vh', background:'#070711', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px', position:'relative', overflow:'hidden' },
  blob1: { position:'absolute', top:'-20%', right:'-10%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle, rgba(108,71,255,0.12) 0%, transparent 70%)', pointerEvents:'none' },
  blob2: { position:'absolute', bottom:'-15%', left:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', pointerEvents:'none' },
  grid: { position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(108,71,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(108,71,255,0.03) 1px, transparent 1px)', backgroundSize:'40px 40px', pointerEvents:'none' },
  card: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:20, padding:'40px 36px', width:'100%', maxWidth:440, position:'relative', zIndex:1, boxShadow:'0 24px 80px rgba(0,0,0,0.6)' },
  logoWrap: { display:'flex', alignItems:'center', gap:10, marginBottom:28 },
  logoIcon: { width:36, height:36, borderRadius:10, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center' },
  logoText: { fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:18, color:'#f0f0ff' },
  title: { fontFamily:'Syne, sans-serif', fontSize:26, fontWeight:800, color:'#f0f0ff', marginBottom:6 },
  subtitle: { color:'#9090bb', fontSize:14, marginBottom:24 },
  roleToggle: { display:'flex', gap:8, marginBottom:24, background:'#14142a', padding:4, borderRadius:10 },
  roleBtn: { flex:1, padding:'9px 12px', border:'none', borderRadius:8, background:'transparent', color:'#9090bb', cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' },
  roleBtnActive: { background:'#6c47ff', color:'#fff' },
  form: { display:'flex', flexDirection:'column', gap:14 },
  inputWrap: { display:'flex', alignItems:'center', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, transition:'border-color 0.2s', position:'relative' },
  icon: { paddingLeft:14, color:'#505078', display:'flex', alignItems:'center', flexShrink:0 },
  input: { flex:1, background:'transparent', border:'none', outline:'none', color:'#f0f0ff', fontSize:14, padding:'13px 14px', fontFamily:'DM Sans, sans-serif', width:'100%' },
  eyeBtn: { position:'absolute', right:12, background:'none', border:'none', cursor:'pointer', color:'#505078', padding:4, display:'flex', alignItems:'center' },
  btn: { marginTop:6, padding:'14px', background:'linear-gradient(135deg, #6c47ff, #5038cc)', border:'none', borderRadius:10, color:'#fff', fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'opacity 0.2s' },
  spinner: { width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' },
  switchText: { marginTop:24, textAlign:'center', color:'#505078', fontSize:14 },
  link: { color:'#6c47ff', fontWeight:600 },
};
