import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Tag, FileText, Type, ArrowRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const CATEGORIES = ['workshop', 'seminar', 'hackathon', 'cultural', 'sports', 'conference', 'other'];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', category: 'workshop', venue: '',
    date: '', endDate: '', maxAttendees: 100, registrationDeadline: '', tags: []
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.tags.includes(tagInput.trim())) {
        setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tag) => setForm({ ...form, tags: form.tags.filter(t => t !== tag) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.venue || !form.date) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const res = await API.post('/events', form);
      toast.success('Event created successfully! 🎉');
      navigate(`/events/${res.data.event._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Create Event</h1>
        <p style={s.subtitle}>Fill in the details to publish your campus event</p>
      </div>

      <form onSubmit={handleSubmit} style={s.form}>
        <div style={s.grid2}>
          {/* Left column */}
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <Section title="Basic Information" icon={<Type size={16} />}>
              <Field label="Event Title *">
                <input type="text" placeholder="e.g. React Workshop 2025" value={form.title}
                  onChange={set('title')} style={s.input} required />
              </Field>
              <Field label="Description *">
                <textarea placeholder="Describe the event, what attendees will learn or experience…"
                  value={form.description} onChange={set('description')}
                  style={{ ...s.input, minHeight:120, resize:'vertical' }} required />
              </Field>
              <Field label="Category">
                <select value={form.category} onChange={set('category')} style={s.input}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </Field>
            </Section>

            <Section title="Tags" icon={<Tag size={16} />}>
              <div style={s.tagsRow}>
                {form.tags.map(tag => (
                  <span key={tag} style={s.tag}>
                    #{tag}
                    <button type="button" onClick={() => removeTag(tag)} style={s.tagRemove}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <input type="text" placeholder="Type a tag and press Enter" value={tagInput}
                onChange={e => setTagInput(e.target.value)} onKeyDown={addTag}
                style={s.input} />
            </Section>
          </div>

          {/* Right column */}
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <Section title="Date & Time" icon={<Calendar size={16} />}>
              <Field label="Start Date & Time *">
                <input type="datetime-local" value={form.date} onChange={set('date')} style={s.input} required />
              </Field>
              <Field label="End Date & Time">
                <input type="datetime-local" value={form.endDate} onChange={set('endDate')} style={s.input} />
              </Field>
              <Field label="Registration Deadline">
                <input type="datetime-local" value={form.registrationDeadline}
                  onChange={set('registrationDeadline')} style={s.input} />
              </Field>
            </Section>

            <Section title="Venue & Capacity" icon={<MapPin size={16} />}>
              <Field label="Venue *">
                <input type="text" placeholder="e.g. Main Auditorium, Room 204" value={form.venue}
                  onChange={set('venue')} style={s.input} required />
              </Field>
              <Field label="Max Attendees">
                <input type="number" min={1} max={10000} value={form.maxAttendees}
                  onChange={set('maxAttendees')} style={s.input} />
              </Field>
            </Section>
          </div>
        </div>

        <div style={s.submitRow}>
          <button type="button" onClick={() => navigate('/events')} style={s.cancelBtn}>Cancel</button>
          <button type="submit" disabled={loading} style={s.submitBtn}>
            {loading ? <div style={s.spinner} /> : <><span>Publish Event</span><ArrowRight size={18} /></>}
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div style={s.section}>
      <div style={s.sectionHead}>
        <span style={{ color:'#505078', display:'flex' }}>{icon}</span>
        <h3 style={s.sectionTitle}>{title}</h3>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>{children}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  );
}

const s = {
  page: { display:'flex', flexDirection:'column', gap:24 },
  header: { marginBottom:4 },
  title: { fontFamily:'Syne, sans-serif', fontSize:28, fontWeight:800, color:'#f0f0ff', marginBottom:6 },
  subtitle: { color:'#505078', fontSize:14 },
  form: { display:'flex', flexDirection:'column', gap:20 },
  grid2: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:20 },
  section: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:14, padding:'22px' },
  sectionHead: { display:'flex', alignItems:'center', gap:8, marginBottom:18 },
  sectionTitle: { fontFamily:'Syne, sans-serif', fontSize:14, fontWeight:700, color:'#f0f0ff' },
  label: { display:'block', color:'#9090bb', fontSize:12, fontWeight:500, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.05em' },
  input: { width:'100%', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, padding:'11px 14px', color:'#f0f0ff', fontSize:14, outline:'none', fontFamily:'DM Sans, sans-serif', transition:'border-color 0.2s', colorScheme:'dark' },
  tagsRow: { display:'flex', flexWrap:'wrap', gap:8, marginBottom:8, minHeight:10 },
  tag: { display:'flex', alignItems:'center', gap:6, background:'rgba(108,71,255,0.1)', border:'1px solid rgba(108,71,255,0.3)', color:'#a080ff', borderRadius:20, padding:'4px 10px', fontSize:12, fontWeight:600 },
  tagRemove: { background:'none', border:'none', color:'#a080ff', cursor:'pointer', padding:0, display:'flex', alignItems:'center' },
  submitRow: { display:'flex', justifyContent:'flex-end', gap:12, paddingTop:8 },
  cancelBtn: { padding:'12px 24px', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, color:'#9090bb', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif' },
  submitBtn: { padding:'12px 28px', background:'linear-gradient(135deg, #6c47ff, #5038cc)', border:'none', borderRadius:10, color:'#fff', fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', gap:8 },
  spinner: { width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' },
};
