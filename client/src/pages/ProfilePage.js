import React, { useState } from 'react';
import { User, Mail, Building, Hash, Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '', studentId: user?.studentId || '' });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await API.patch('/auth/me', form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Profile</h1>

      {/* Avatar card */}
      <div style={s.heroCard}>
        <div style={s.bigAvatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <div>
          <h2 style={s.heroName}>{user?.name}</h2>
          <p style={s.heroEmail}>{user?.email}</p>
          <div style={s.roleChip}>{user?.role === 'organizer' ? '📋 Organizer' : '🎓 Student'}</div>
        </div>
      </div>

      <div style={s.grid2}>
        {/* Edit form */}
        <div style={s.card}>
          <div style={s.cardHead}>
            <h3 style={s.cardTitle}><User size={16} /> Personal Info</h3>
            {!editing && <button onClick={() => setEditing(true)} style={s.editBtn}>Edit</button>}
          </div>

          <div style={s.fields}>
            {[
              { key:'name', label:'Full Name', icon:<User size={15}/>, placeholder:'Your name' },
              { key:'department', label:'Department', icon:<Building size={15}/>, placeholder:'e.g. Computer Science' },
              ...(user?.role === 'student' ? [{ key:'studentId', label:'Student ID', icon:<Hash size={15}/>, placeholder:'e.g. CS20210001' }] : []),
            ].map(({ key, label, icon, placeholder }) => (
              <div key={key}>
                <label style={s.label}>{label}</label>
                <div style={s.inputWrap}>
                  <span style={s.inputIcon}>{icon}</span>
                  <input type="text" value={form[key]} placeholder={placeholder}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    disabled={!editing}
                    style={{ ...s.input, opacity: editing ? 1 : 0.6, cursor: editing ? 'text' : 'default' }} />
                </div>
              </div>
            ))}
          </div>

          {editing && (
            <div style={{ display:'flex', gap:10, marginTop:8 }}>
              <button onClick={() => setEditing(false)} style={s.cancelBtn}>Cancel</button>
              <button onClick={handleSave} disabled={loading} style={s.saveBtn}>
                {loading ? <div style={s.spinner} /> : <><Save size={15} /> Save Changes</>}
              </button>
            </div>
          )}
        </div>

        {/* Account info */}
        <div style={s.card}>
          <h3 style={s.cardTitle}><Shield size={16} /> Account Details</h3>
          <div style={s.infoRows}>
            {[
              { label:'Email', val: user?.email, icon:<Mail size={14}/> },
              { label:'Role', val: user?.role, icon:<Shield size={14}/> },
              { label:'Email Verified', val: user?.isVerified ? '✅ Verified' : '❌ Not verified' },
              { label:'Member Since', val: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : '—' },
            ].map(({ label, val, icon }) => (
              <div key={label} style={s.infoRow}>
                <span style={s.infoLabel}>{label}</span>
                <span style={{ ...s.infoVal, textTransform: label === 'Role' ? 'capitalize' : 'none' }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display:'flex', flexDirection:'column', gap:24 },
  title: { fontFamily:'Syne, sans-serif', fontSize:28, fontWeight:800, color:'#f0f0ff' },
  heroCard: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:16, padding:'28px', display:'flex', alignItems:'center', gap:24, flexWrap:'wrap' },
  bigAvatar: { width:80, height:80, borderRadius:20, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne, sans-serif', fontWeight:800, fontSize:32, color:'#fff', flexShrink:0 },
  heroName: { fontFamily:'Syne, sans-serif', fontSize:24, fontWeight:800, color:'#f0f0ff', marginBottom:6 },
  heroEmail: { color:'#9090bb', fontSize:14, marginBottom:10 },
  roleChip: { display:'inline-block', background:'rgba(108,71,255,0.1)', border:'1px solid rgba(108,71,255,0.2)', borderRadius:20, padding:'5px 14px', color:'#a080ff', fontSize:13, fontWeight:600 },
  grid2: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:20 },
  card: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:14, padding:'22px', display:'flex', flexDirection:'column', gap:16 },
  cardHead: { display:'flex', justifyContent:'space-between', alignItems:'center' },
  cardTitle: { fontFamily:'Syne, sans-serif', fontSize:14, fontWeight:700, color:'#f0f0ff', display:'flex', alignItems:'center', gap:8 },
  editBtn: { background:'rgba(108,71,255,0.1)', border:'1px solid rgba(108,71,255,0.2)', color:'#a080ff', borderRadius:8, padding:'5px 14px', cursor:'pointer', fontSize:12, fontWeight:700, fontFamily:'DM Sans, sans-serif' },
  fields: { display:'flex', flexDirection:'column', gap:14 },
  label: { display:'block', color:'#9090bb', fontSize:12, fontWeight:500, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.05em' },
  inputWrap: { display:'flex', alignItems:'center', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, transition:'border-color 0.2s' },
  inputIcon: { padding:'0 12px', color:'#505078', display:'flex', alignItems:'center' },
  input: { flex:1, background:'transparent', border:'none', outline:'none', color:'#f0f0ff', fontSize:14, padding:'12px 12px 12px 0', fontFamily:'DM Sans, sans-serif' },
  cancelBtn: { flex:1, padding:'10px', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, color:'#9090bb', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif' },
  saveBtn: { flex:2, padding:'10px', background:'linear-gradient(135deg, #6c47ff, #5038cc)', border:'none', borderRadius:10, color:'#fff', fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 },
  spinner: { width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' },
  infoRows: { display:'flex', flexDirection:'column', gap:12 },
  infoRow: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid #1e1e38' },
  infoLabel: { color:'#505078', fontSize:13 },
  infoVal: { color:'#f0f0ff', fontSize:13, fontWeight:600, textAlign:'right' },
};
