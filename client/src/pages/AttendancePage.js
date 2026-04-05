import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle, Clock, Award, Download } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import API from '../utils/api';

export default function AttendancePage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    API.get('/attendance/my/history')
      .then(res => setHistory(res.data.history || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCertificate = async (eventId, title) => {
    try {
      const res = await API.get(`/certificates/generate/${eventId}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href = url;
      a.download = `certificate-${title.replace(/\s+/g, '-')}.png`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot generate certificate yet');
    }
  };

  const filtered = history.filter(h => {
    if (filter === 'checked-in') return h.checkedIn;
    if (filter === 'pending') return !h.checkedIn;
    if (filter === 'certified') return h.certificateIssued;
    return true;
  });

  const stats = {
    total: history.length,
    checkedIn: history.filter(h => h.checkedIn).length,
    certified: history.filter(h => h.certificateIssued).length,
    upcoming: history.filter(h => new Date(h.date) > new Date()).length,
  };

  if (loading) return <div style={{ textAlign:'center', padding:60, color:'#505078' }}>Loading attendance…</div>;

  return (
    <div style={s.page}>
      <h1 style={s.title}>My Attendance</h1>

      {/* Stats row */}
      <div style={s.statsRow}>
        {[
          { label:'Total', value:stats.total, color:'#6c47ff' },
          { label:'Checked In', value:stats.checkedIn, color:'#00e5a0' },
          { label:'Certificates', value:stats.certified, color:'#ffd60a' },
          { label:'Upcoming', value:stats.upcoming, color:'#00d4ff' },
        ].map(st => (
          <div key={st.label} style={s.statPill}>
            <span style={{ ...s.statNum, color:st.color }}>{st.value}</span>
            <span style={s.statLabel}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={s.tabs}>
        {[['all','All'],['checked-in','Checked In'],['pending','Pending'],['certified','Certified']].map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)}
            style={{ ...s.tab, ...(filter === v ? s.tabActive : {}) }}>{l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={s.empty}>
          <Calendar size={48} color="#303055" style={{ marginBottom:12 }} />
          <p>No events found in this category.</p>
          <Link to="/events" style={s.browseLink}>Browse Events →</Link>
        </div>
      ) : (
        <div style={s.list}>
          {filtered.map((item, i) => (
            <div key={item._id} style={{ ...s.card, animationDelay:`${i * 0.05}s` }}>
              <div style={s.cardLeft}>
                <div style={s.dateBlock}>
                  <span style={s.dateDay}>{format(new Date(item.date), 'd')}</span>
                  <span style={s.dateMon}>{format(new Date(item.date), 'MMM')}</span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <Link to={`/events/${item._id}`} style={s.eventName}>{item.title}</Link>
                  <div style={s.eventMeta}>
                    <span>{item.venue}</span>
                    <span>•</span>
                    <span style={{ textTransform:'capitalize' }}>{item.category}</span>
                    <span>•</span>
                    <span>by {item.organizerName}</span>
                  </div>
                </div>
              </div>
              <div style={s.cardRight}>
                {item.checkedIn ? (
                  <span style={s.checkBadge}><CheckCircle size={12} /> Checked In</span>
                ) : (
                  <span style={s.pendingBadge}><Clock size={12} /> Registered</span>
                )}
                {item.checkedIn && (
                  <button onClick={() => handleCertificate(item._id, item.title)} style={s.certBtn} title="Download Certificate">
                    <Award size={14} /> {item.certificateIssued ? 'Re-download' : 'Get Certificate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { display:'flex', flexDirection:'column', gap:22 },
  title: { fontFamily:'Syne, sans-serif', fontSize:28, fontWeight:800, color:'#f0f0ff' },
  statsRow: { display:'flex', gap:12, flexWrap:'wrap' },
  statPill: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:12, padding:'14px 20px', display:'flex', flexDirection:'column', alignItems:'center', gap:4, minWidth:90 },
  statNum: { fontFamily:'Syne, sans-serif', fontSize:26, fontWeight:800 },
  statLabel: { color:'#505078', fontSize:12 },
  tabs: { display:'flex', gap:8, background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:12, padding:4 },
  tab: { flex:1, padding:'8px 12px', border:'none', borderRadius:9, background:'transparent', color:'#9090bb', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif', transition:'all 0.15s' },
  tabActive: { background:'rgba(108,71,255,0.12)', color:'#a080ff' },
  list: { display:'flex', flexDirection:'column', gap:10 },
  card: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:12, padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, animation:'fadeUp 0.4s ease both', flexWrap:'wrap' },
  cardLeft: { display:'flex', alignItems:'center', gap:16, flex:1, minWidth:0 },
  dateBlock: { display:'flex', flexDirection:'column', alignItems:'center', background:'#14142a', border:'1px solid #1e1e38', borderRadius:10, padding:'8px 12px', flexShrink:0 },
  dateDay: { fontFamily:'Syne, sans-serif', fontSize:22, fontWeight:800, color:'#6c47ff', lineHeight:1 },
  dateMon: { color:'#9090bb', fontSize:11, textTransform:'uppercase', fontWeight:600 },
  eventName: { color:'#f0f0ff', fontSize:14, fontWeight:700, display:'block', marginBottom:4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', fontFamily:'Syne, sans-serif' },
  eventMeta: { color:'#505078', fontSize:12, display:'flex', gap:6, flexWrap:'wrap' },
  cardRight: { display:'flex', alignItems:'center', gap:10, flexShrink:0 },
  checkBadge: { display:'flex', alignItems:'center', gap:5, fontSize:12, fontWeight:700, color:'#00e5a0', background:'rgba(0,229,160,0.1)', padding:'5px 12px', borderRadius:20 },
  pendingBadge: { display:'flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, color:'#9090bb', background:'#14142a', padding:'5px 12px', borderRadius:20 },
  certBtn: { display:'flex', alignItems:'center', gap:6, fontSize:12, fontWeight:700, color:'#000', background:'linear-gradient(135deg, #ffd60a, #ff8800)', border:'none', borderRadius:20, padding:'5px 12px', cursor:'pointer', fontFamily:'DM Sans, sans-serif' },
  empty: { textAlign:'center', padding:'60px 20px', color:'#505078', display:'flex', flexDirection:'column', alignItems:'center', gap:8 },
  browseLink: { color:'#6c47ff', fontWeight:700, fontSize:14 },
};
