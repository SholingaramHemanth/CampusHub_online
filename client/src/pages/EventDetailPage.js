import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock, Tag, UserCheck, Download, QrCode, Trash2, Edit, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const catColors = { workshop:'#6c47ff', seminar:'#00d4ff', hackathon:'#ff4d9e', cultural:'#ffd60a', sports:'#00e5a0', conference:'#ff8800', other:'#9090bb' };

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regLoading, setRegLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const fetchEvent = async () => {
    try {
      const res = await API.get(`/events/${id}`);
      setEvent(res.data.event);
    } catch { toast.error('Event not found'); navigate('/events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvent(); }, [id]);

  const isRegistered = event?.attendees?.some(a => a.user?._id === user?._id || a.user === user?._id);
  const isOrganizer = event?.organizer?._id === user?._id || event?.organizer === user?._id;
  const myAttendance = event?.attendees?.find(a => a.user?._id === user?._id || a.user === user?._id);
  const isFull = event?.attendees?.length >= event?.maxAttendees;
  const color = catColors[event?.category] || '#9090bb';

  const handleRegister = async () => {
    setRegLoading(true);
    try {
      if (isRegistered) {
        await API.delete(`/attendance/register/${id}`);
        toast.success('Unregistered from event');
      } else {
        await API.post(`/attendance/register/${id}`);
        toast.success('Registered! See you there 🎉');
      }
      fetchEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setRegLoading(false); }
  };

  const handleCertificate = async () => {
    try {
      const res = await API.get(`/certificates/generate/${id}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${event.title.replace(/\s+/g, '-')}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot generate certificate');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await API.delete(`/events/${id}`);
      toast.success('Event deleted');
      navigate('/events');
    } catch (err) { toast.error('Failed to delete'); }
  };

  if (loading) return <div style={{ display:'flex', justifyContent:'center', padding:60 }}><div style={{ width:40, height:40, border:'3px solid #6c47ff', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} /></div>;
  if (!event) return null;

  return (
    <div style={s.page}>
      <button onClick={() => navigate('/events')} style={s.backBtn}><ArrowLeft size={16} /> Back to Events</button>

      {/* Hero */}
      <div style={{ ...s.hero, borderTopColor: color }}>
        <div style={s.heroTop}>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            <span style={{ ...s.badge, color, background:`${color}15`, border:`1px solid ${color}30` }}>{event.category}</span>
            <span style={{ ...s.badge, ...getStatusStyle(event.status) }}>{event.status}</span>
          </div>
          {isOrganizer && (
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={() => setShowQR(!showQR)} style={s.iconBtn} title="View QR Code"><QrCode size={16} /></button>
              <button onClick={handleDelete} style={{ ...s.iconBtn, color:'#ff4444' }}><Trash2 size={16} /></button>
            </div>
          )}
        </div>

        <h1 style={s.eventTitle}>{event.title}</h1>
        <p style={s.eventDesc}>{event.description}</p>

        <div style={s.metaGrid}>
          {[
            { icon:<Calendar size={15}/>, label:'Date', val: format(new Date(event.date), 'EEEE, MMMM d, yyyy') },
            { icon:<Clock size={15}/>, label:'Time', val: format(new Date(event.date), 'h:mm a') + (event.endDate ? ` – ${format(new Date(event.endDate), 'h:mm a')}` : '') },
            { icon:<MapPin size={15}/>, label:'Venue', val: event.venue },
            { icon:<Users size={15}/>, label:'Capacity', val: `${event.attendees?.length || 0} / ${event.maxAttendees} registered` },
          ].map(({ icon, label, val }) => (
            <div key={label} style={s.metaItem}>
              <span style={{ color: '#505078', display:'flex' }}>{icon}</span>
              <div>
                <div style={s.metaLabel}>{label}</div>
                <div style={s.metaVal}>{val}</div>
              </div>
            </div>
          ))}
        </div>

        {event.tags?.length > 0 && (
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:16 }}>
            {event.tags.map(tag => (
              <span key={tag} style={s.tagChip}>#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div style={s.bottomGrid}>
        {/* Actions */}
        <div style={s.actionsCard}>
          <h3 style={s.cardTitle}>Actions</h3>

          {/* Organizer info */}
          <div style={s.organizerRow}>
            <div style={s.orgAvatar}>{(event.organizerName || event.organizer?.name || 'O')[0]}</div>
            <div>
              <div style={{ color:'#f0f0ff', fontSize:13, fontWeight:600 }}>{event.organizerName || event.organizer?.name}</div>
              <div style={{ color:'#505078', fontSize:12 }}>Organizer</div>
            </div>
          </div>

          {/* Progress */}
          <div style={{ marginBottom:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ color:'#9090bb', fontSize:12 }}>Registration</span>
              <span style={{ color:'#f0f0ff', fontSize:12, fontWeight:600 }}>{Math.round((event.attendees?.length / event.maxAttendees) * 100)}%</span>
            </div>
            <div style={s.progress}>
              <div style={{ ...s.progressFill, width:`${Math.min(100, (event.attendees?.length / event.maxAttendees) * 100)}%`, background: isFull ? '#ff4444' : color }} />
            </div>
            <div style={{ color:'#505078', fontSize:11, marginTop:4 }}>{event.maxAttendees - (event.attendees?.length||0)} spots left</div>
          </div>

          {/* Register button */}
          {!isOrganizer && event.status !== 'cancelled' && event.status !== 'completed' && (
            <button onClick={handleRegister} disabled={regLoading || (isFull && !isRegistered)}
              style={{ ...s.actionBtn, background: isRegistered ? '#14142a' : `linear-gradient(135deg, ${color}, ${color}bb)`, border: isRegistered ? `1px solid ${color}` : 'none', color: isRegistered ? color : '#fff', opacity: (isFull && !isRegistered) ? 0.5 : 1 }}>
              {regLoading ? <div style={s.spinner} /> : isRegistered ? '✓ Unregister' : isFull ? 'Event Full' : 'Register Now'}
            </button>
          )}

          {/* Certificate */}
          {myAttendance?.checkedIn && (
            <button onClick={handleCertificate} style={{ ...s.actionBtn, background:'linear-gradient(135deg, #ffd60a, #ff8800)', color:'#000', fontWeight:700, marginTop:8 }}>
              <Download size={15} /> Download Certificate
            </button>
          )}

          {/* Status badge */}
          {isRegistered && (
            <div style={s.statusMsg}>
              {myAttendance?.checkedIn
                ? <><span style={{ color:'#00e5a0' }}>✓</span> Checked in {myAttendance.checkedInAt && `at ${format(new Date(myAttendance.checkedInAt), 'h:mm a')}`}</>
                : <><span style={{ color:'#ffd60a' }}>●</span> Registered — check in at the event</>}
            </div>
          )}
        </div>

        {/* QR Code (organizer) */}
        {isOrganizer && showQR && event.qrCode && (
          <div style={s.qrCard}>
            <h3 style={s.cardTitle}>QR Check-In Code</h3>
            <p style={{ color:'#9090bb', fontSize:13, marginBottom:16 }}>Participants scan this to check in</p>
            <img src={event.qrCode} alt="QR" style={{ width:200, height:200, borderRadius:12, border:'2px solid #2e2e50', display:'block', margin:'0 auto' }} />
            <div style={{ textAlign:'center', marginTop:12 }}>
              <a href={event.qrCode} download="event-qr.png" style={{ color:'#6c47ff', fontSize:13, fontWeight:600 }}>Download QR →</a>
            </div>
          </div>
        )}

        {/* Attendees (organizer) */}
        {isOrganizer && (
          <div style={s.attendeesCard}>
            <h3 style={s.cardTitle}>Attendees ({event.attendees?.length || 0})</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:300, overflowY:'auto' }}>
              {event.attendees?.length === 0 ? (
                <p style={{ color:'#505078', fontSize:14 }}>No registrations yet</p>
              ) : event.attendees?.map(a => (
                <div key={a._id} style={s.attendeeRow}>
                  <div style={s.attAvatar}>{(a.user?.name||'?')[0]}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ color:'#f0f0ff', fontSize:13, fontWeight:600 }}>{a.user?.name || 'Unknown'}</div>
                    <div style={{ color:'#505078', fontSize:12 }}>{a.user?.email}</div>
                  </div>
                  {a.checkedIn
                    ? <span style={{ fontSize:11, color:'#00e5a0', background:'rgba(0,229,160,0.1)', padding:'2px 8px', borderRadius:20 }}>✓ In</span>
                    : <span style={{ fontSize:11, color:'#505078', background:'#14142a', padding:'2px 8px', borderRadius:20 }}>Pending</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getStatusStyle(status) {
  const map = { upcoming:{background:'rgba(0,212,255,0.1)',color:'#00d4ff',border:'1px solid rgba(0,212,255,0.2)'}, ongoing:{background:'rgba(0,229,160,0.1)',color:'#00e5a0',border:'1px solid rgba(0,229,160,0.2)'}, completed:{background:'rgba(144,144,187,0.1)',color:'#9090bb',border:'1px solid rgba(144,144,187,0.2)'}, cancelled:{background:'rgba(255,68,68,0.1)',color:'#ff4444',border:'1px solid rgba(255,68,68,0.2)'} };
  return map[status] || map.upcoming;
}

const s = {
  page: { display:'flex', flexDirection:'column', gap:20 },
  backBtn: { display:'flex', alignItems:'center', gap:8, background:'none', border:'none', color:'#9090bb', cursor:'pointer', fontSize:14, fontFamily:'DM Sans, sans-serif', padding:0 },
  hero: { background:'#0f0f1c', border:'1px solid #1e1e38', borderTop:'3px solid', borderRadius:16, padding:'28px' },
  heroTop: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  badge: { fontSize:12, fontWeight:700, padding:'4px 12px', borderRadius:20, textTransform:'capitalize' },
  iconBtn: { background:'#14142a', border:'1px solid #1e1e38', borderRadius:8, padding:'6px 10px', cursor:'pointer', color:'#9090bb', display:'flex', alignItems:'center' },
  eventTitle: { fontFamily:'Syne, sans-serif', fontSize:28, fontWeight:800, color:'#f0f0ff', marginBottom:12, lineHeight:1.3 },
  eventDesc: { color:'#9090bb', fontSize:15, lineHeight:1.7, marginBottom:20 },
  metaGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:14 },
  metaItem: { display:'flex', gap:10, alignItems:'flex-start' },
  metaLabel: { color:'#505078', fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:2 },
  metaVal: { color:'#f0f0ff', fontSize:13, fontWeight:500 },
  tagChip: { background:'#14142a', border:'1px solid #1e1e38', borderRadius:20, padding:'3px 10px', color:'#9090bb', fontSize:12 },
  bottomGrid: { display:'grid', gridTemplateColumns:'280px 1fr', gap:16, alignItems:'start', flexWrap:'wrap' },
  actionsCard: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:14, padding:'20px', display:'flex', flexDirection:'column', gap:12 },
  qrCard: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:14, padding:'20px' },
  attendeesCard: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:14, padding:'20px' },
  cardTitle: { fontFamily:'Syne, sans-serif', fontSize:15, fontWeight:700, color:'#f0f0ff', marginBottom:14 },
  organizerRow: { display:'flex', alignItems:'center', gap:10, padding:'10px', background:'#14142a', borderRadius:10, marginBottom:4 },
  orgAvatar: { width:36, height:36, borderRadius:10, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne, sans-serif', fontWeight:800, fontSize:15, color:'#fff', flexShrink:0 },
  progress: { height:6, background:'#1e1e38', borderRadius:3, overflow:'hidden' },
  progressFill: { height:'100%', borderRadius:3, transition:'width 0.3s' },
  actionBtn: { width:'100%', padding:'12px', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'Syne, sans-serif', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'opacity 0.2s' },
  spinner: { width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' },
  statusMsg: { display:'flex', alignItems:'center', gap:6, color:'#9090bb', fontSize:13, padding:'10px', background:'#14142a', borderRadius:8 },
  attendeeRow: { display:'flex', alignItems:'center', gap:10, padding:'10px', background:'#14142a', borderRadius:8 },
  attAvatar: { width:32, height:32, borderRadius:8, background:'linear-gradient(135deg, #1e1e38, #2e2e50)', display:'flex', alignItems:'center', justifyContent:'center', color:'#9090bb', fontWeight:700, fontSize:14, flexShrink:0 },
};
