import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Award, TrendingUp, ArrowRight, Clock, MapPin, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { format, isAfter } from 'date-fns';

const categoryColors = {
  workshop: '#6c47ff', seminar: '#00d4ff', hackathon: '#ff4d9e',
  cultural: '#ffd60a', sports: '#00e5a0', conference: '#ff8800', other: '#9090bb'
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/events?status=upcoming'),
      API.get('/attendance/my/history')
    ]).then(([evRes, histRes]) => {
      setEvents(evRes.data.events?.slice(0, 5) || []);
      setHistory(histRes.data.history || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Events Attended', value: history.length, icon: <Calendar size={20} />, color: '#6c47ff', bg: 'rgba(108,71,255,0.1)' },
    { label: 'Check-ins Done', value: history.filter(h => h.checkedIn).length, icon: <Users size={20} />, color: '#00e5a0', bg: 'rgba(0,229,160,0.1)' },
    { label: 'Certificates', value: history.filter(h => h.certificateIssued).length, icon: <Award size={20} />, color: '#ffd60a', bg: 'rgba(255,214,10,0.1)' },
    { label: 'Upcoming', value: events.filter(e => isAfter(new Date(e.date), new Date())).length, icon: <TrendingUp size={20} />, color: '#00d4ff', bg: 'rgba(0,212,255,0.1)' },
  ];

  if (loading) return <LoadingState />;

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>
            Good {getGreeting()},{' '}
            <span style={{ background: 'linear-gradient(135deg, #6c47ff, #00d4ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {user?.name?.split(' ')[0]}
            </span> 👋
          </h1>
          <p style={s.subtitle}>{format(new Date(), 'EEEE, MMMM do yyyy')}</p>
        </div>
        <div style={s.roleBadge}>
          <span>{user?.role === 'organizer' ? '📋 Organizer' : '🎓 Student'}</span>
        </div>
      </div>

      {/* Stats */}
      <div style={s.statsGrid}>
        {stats.map((stat, i) => (
          <div key={i} style={{ ...s.statCard, animationDelay: `${i * 0.1}s` }}>
            <div style={{ ...s.statIcon, background: stat.bg, color: stat.color }}>{stat.icon}</div>
            <div>
              <div style={{ ...s.statValue, color: stat.color }}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={s.grid2col}>
        {/* Upcoming Events */}
        <div style={s.section}>
          <div style={s.sectionHead}>
            <h2 style={s.sectionTitle}>Upcoming Events</h2>
            <Link to="/events" style={s.viewAll}>View all <ArrowRight size={14} /></Link>
          </div>
          <div style={s.eventList}>
            {events.length === 0 ? (
              <div style={s.empty}>No upcoming events</div>
            ) : events.map(event => (
              <Link to={`/events/${event._id}`} key={event._id} style={s.eventCard}>
                <div style={{ ...s.catDot, background: categoryColors[event.category] || '#9090bb' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={s.eventTitle}>{event.title}</div>
                  <div style={s.eventMeta}>
                    <span style={s.metaItem}><Clock size={12} />{format(new Date(event.date), 'MMM d, h:mm a')}</span>
                    <span style={s.metaItem}><MapPin size={12} />{event.venue}</span>
                  </div>
                </div>
                <div style={{ ...s.catTag, color: categoryColors[event.category] || '#9090bb', background: `${categoryColors[event.category]}18` }}>
                  {event.category}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={s.section}>
          <div style={s.sectionHead}>
            <h2 style={s.sectionTitle}>My Activity</h2>
            <Link to="/attendance" style={s.viewAll}>View all <ArrowRight size={14} /></Link>
          </div>
          <div style={s.eventList}>
            {history.length === 0 ? (
              <div style={s.empty}>No activity yet. Register for events!</div>
            ) : history.slice(0, 5).map(item => (
              <div key={item._id} style={s.activityCard}>
                <div style={s.activityLeft}>
                  <div style={s.activityTitle}>{item.title}</div>
                  <div style={s.activityDate}>{format(new Date(item.date), 'MMM d, yyyy')}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {item.checkedIn && <span style={{ ...s.badge, background: 'rgba(0,229,160,0.1)', color: '#00e5a0' }}>✓ Checked in</span>}
                  {item.certificateIssued && <span style={{ ...s.badge, background: 'rgba(255,214,10,0.1)', color: '#ffd60a' }}>🏆 Cert</span>}
                  {!item.checkedIn && <span style={{ ...s.badge, background: 'rgba(144,144,187,0.1)', color: '#9090bb' }}>Registered</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function LoadingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} style={{ height: 80, background: '#14142a', borderRadius: 12, animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, #14142a 25%, #1e1e38 50%, #14142a 75%)' }} />
      ))}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: 28 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 800, color: '#f0f0ff', marginBottom: 6 },
  subtitle: { color: '#505078', fontSize: 14 },
  roleBadge: { background: 'rgba(108,71,255,0.1)', border: '1px solid rgba(108,71,255,0.2)', borderRadius: 20, padding: '8px 16px', color: '#a080ff', fontSize: 13, fontWeight: 600 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 },
  statCard: { background: '#0f0f1c', border: '1px solid #1e1e38', borderRadius: 14, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, animation: 'fadeUp 0.5s ease both', transition: 'border-color 0.2s' },
  statIcon: { width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, lineHeight: 1 },
  statLabel: { color: '#505078', fontSize: 12, marginTop: 4 },
  grid2col: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 },
  section: { background: '#0f0f1c', border: '1px solid #1e1e38', borderRadius: 16, padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 },
  sectionHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: '#f0f0ff' },
  viewAll: { color: '#6c47ff', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 },
  eventList: { display: 'flex', flexDirection: 'column', gap: 10 },
  eventCard: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px', background: '#14142a', borderRadius: 10, border: '1px solid #1e1e38', transition: 'border-color 0.2s, background 0.2s', cursor: 'pointer' },
  catDot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  eventTitle: { color: '#f0f0ff', fontSize: 14, fontWeight: 600, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  eventMeta: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  metaItem: { color: '#505078', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 },
  catTag: { fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, textTransform: 'capitalize', flexShrink: 0 },
  activityCard: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px', background: '#14142a', borderRadius: 10, border: '1px solid #1e1e38' },
  activityLeft: { minWidth: 0 },
  activityTitle: { color: '#f0f0ff', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  activityDate: { color: '#505078', fontSize: 12, marginTop: 3 },
  badge: { fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, whiteSpace: 'nowrap' },
  empty: { color: '#505078', fontSize: 14, textAlign: 'center', padding: '20px 0' },
};
