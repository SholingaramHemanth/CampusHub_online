import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { format } from 'date-fns';

export default function CheckInPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');
  const [event, setEvent] = useState(null);

  useEffect(() => {
    API.post(`/attendance/checkin/${code}`)
      .then(res => {
        setStatus('success');
        setMessage(res.data.message);
        setEvent(res.data.event);
        toast.success('Checked in! 🎉');
      })
      .catch(err => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Check-in failed');
        toast.error(err.response?.data?.message || 'Check-in failed');
      });
  }, [code]);

  return (
    <div style={s.page}>
      <div style={s.blob1} /><div style={s.blob2} />
      <div style={s.card}>
        {status === 'loading' && (
          <>
            <div style={s.iconWrap}><Loader size={36} color="#6c47ff" style={{ animation:'spin 1s linear infinite' }} /></div>
            <h2 style={s.heading}>Checking in…</h2>
            <p style={s.sub}>Verifying your attendance</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div style={{ ...s.iconWrap, background:'rgba(0,229,160,0.1)', border:'1px solid rgba(0,229,160,0.3)' }}>
              <CheckCircle size={44} color="#00e5a0" />
            </div>
            <h2 style={{ ...s.heading, color:'#00e5a0' }}>Checked In! 🎉</h2>
            {event && (
              <div style={s.eventInfo}>
                <div style={s.eventName}>{event.title}</div>
                <div style={s.eventDate}>{format(new Date(event.date), 'EEEE, MMMM d • h:mm a')}</div>
              </div>
            )}
            <p style={s.sub}>{message}</p>
            <button onClick={() => navigate('/attendance')} style={s.btn}>View My Attendance →</button>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ ...s.iconWrap, background:'rgba(255,68,68,0.1)', border:'1px solid rgba(255,68,68,0.3)' }}>
              <XCircle size={44} color="#ff4444" />
            </div>
            <h2 style={{ ...s.heading, color:'#ff4444' }}>Check-in Failed</h2>
            <p style={s.sub}>{message}</p>
            <button onClick={() => navigate('/events')} style={s.btn}>Browse Events →</button>
          </>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight:'100vh', background:'#070711', display:'flex', alignItems:'center', justifyContent:'center', padding:24, position:'relative', overflow:'hidden' },
  blob1: { position:'absolute', top:'-15%', left:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(108,71,255,0.1) 0%, transparent 70%)', pointerEvents:'none' },
  blob2: { position:'absolute', bottom:'-15%', right:'-10%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', pointerEvents:'none' },
  card: { background:'#0f0f1c', border:'1px solid #1e1e38', borderRadius:20, padding:'48px 40px', maxWidth:420, width:'100%', textAlign:'center', zIndex:1, boxShadow:'0 24px 80px rgba(0,0,0,0.6)', display:'flex', flexDirection:'column', alignItems:'center', gap:16 },
  iconWrap: { width:88, height:88, borderRadius:'50%', background:'rgba(108,71,255,0.1)', border:'1px solid rgba(108,71,255,0.3)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:8 },
  heading: { fontFamily:'Syne, sans-serif', fontSize:26, fontWeight:800, color:'#f0f0ff' },
  sub: { color:'#9090bb', fontSize:14, lineHeight:1.6 },
  eventInfo: { background:'#14142a', border:'1px solid #1e1e38', borderRadius:12, padding:'16px 20px', width:'100%' },
  eventName: { fontFamily:'Syne, sans-serif', fontSize:16, fontWeight:700, color:'#f0f0ff', marginBottom:6 },
  eventDate: { color:'#9090bb', fontSize:13 },
  btn: { padding:'12px 28px', background:'linear-gradient(135deg, #6c47ff, #5038cc)', border:'none', borderRadius:10, color:'#fff', fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:14, cursor:'pointer', marginTop:8 },
};
