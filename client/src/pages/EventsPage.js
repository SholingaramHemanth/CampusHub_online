import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Calendar, MapPin, Users, Clock, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const CATEGORIES = ['all', 'workshop', 'seminar', 'hackathon', 'cultural', 'sports', 'conference', 'other'];
const STATUSES = ['all', 'upcoming', 'ongoing', 'completed'];

const catColors = {
  workshop: '#6c47ff', seminar: '#00d4ff', hackathon: '#ff4d9e',
  cultural: '#ffd60a', sports: '#00e5a0', conference: '#ff8800', other: '#9090bb'
};

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'all') params.set('category', category);
      if (status !== 'all') params.set('status', status);
      const res = await API.get(`/events?${params}`);
      setEvents(res.data.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, [category, status]);
  useEffect(() => {
    const t = setTimeout(fetchEvents, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Events</h1>
          <p style={s.subtitle}>{events.length} event{events.length !== 1 ? 's' : ''} found</p>
        </div>
        {(user?.role === 'organizer' || user?.role === 'admin') && (
          <Link to="/events/create" style={s.createBtn}>
            <PlusCircle size={16} /> New Event
          </Link>
        )}
      </div>

      {/* Filters */}
      <div style={s.filtersRow}>
        <div style={s.searchWrap}>
          <Search size={15} color="#505078" style={s.searchIcon} />
          <input type="text" placeholder="Search events…" value={search}
            onChange={e => setSearch(e.target.value)} style={s.searchInput} />
        </div>
        <div style={s.filterChips}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ ...s.chip, ...(category === c ? { ...s.chipActive, color: catColors[c] || '#6c47ff', borderColor: catColors[c] || '#6c47ff', background: `${catColors[c] || '#6c47ff'}15` } : {}) }}>
              {c}
            </button>
          ))}
        </div>
        <div style={s.filterChips}>
          {STATUSES.map(st => (
            <button key={st} onClick={() => setStatus(st)}
              style={{ ...s.chip, ...(status === st ? s.chipActive : {}) }}>
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={s.grid}>{[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : events.length === 0 ? (
        <div style={s.empty}>
          <Calendar size={48} color="#303055" style={{ marginBottom: 16 }} />
          <p>No events found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div style={s.grid}>
          {events.map((event, i) => <EventCard key={event._id} event={event} delay={i * 0.05} />)}
        </div>
      )}
    </div>
  );
}

function EventCard({ event, delay }) {
  const color = catColors[event.category] || '#9090bb';
  const isFull = event.attendeeCount >= event.maxAttendees;

  return (
    <Link to={`/events/${event._id}`} style={{ ...s.card, animationDelay: `${delay}s` }}>
      {/* Top accent bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${color}, transparent)`, borderRadius: '12px 12px 0 0', margin: '-1px -1px 0' }} />

      <div style={s.cardBody}>
        <div style={s.cardTop}>
          <span style={{ ...s.catBadge, color, background: `${color}15`, border: `1px solid ${color}30` }}>
            {event.category}
          </span>
          <span style={{ ...s.statusBadge, ...getStatusStyle(event.status) }}>{event.status}</span>
        </div>

        <h3 style={s.cardTitle}>{event.title}</h3>
        <p style={s.cardDesc}>{event.description?.slice(0, 80)}…</p>

        <div style={s.cardMeta}>
          <div style={s.metaRow}><Clock size={13} color="#505078" /><span>{format(new Date(event.date), 'MMM d, yyyy • h:mm a')}</span></div>
          <div style={s.metaRow}><MapPin size={13} color="#505078" /><span>{event.venue}</span></div>
          <div style={s.metaRow}>
            <Users size={13} color="#505078" />
            <span>{event.attendeeCount}/{event.maxAttendees}</span>
            <div style={s.progressBar}>
              <div style={{ ...s.progressFill, width: `${Math.min(100, (event.attendeeCount / event.maxAttendees) * 100)}%`, background: isFull ? '#ff4444' : color }} />
            </div>
            {isFull && <span style={{ color: '#ff4444', fontSize: 11 }}>Full</span>}
          </div>
        </div>

        <div style={s.cardFooter}>
          <span style={s.organizerText}>by {event.organizerName || event.organizer?.name}</span>
          {event.isRegistered && <span style={s.registeredBadge}>✓ Registered</span>}
        </div>
      </div>
    </Link>
  );
}

function getStatusStyle(status) {
  const map = {
    upcoming: { background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' },
    ongoing: { background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' },
    completed: { background: 'rgba(144,144,187,0.1)', color: '#9090bb', border: '1px solid rgba(144,144,187,0.2)' },
    cancelled: { background: 'rgba(255,68,68,0.1)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.2)' },
  };
  return map[status] || map.upcoming;
}

function SkeletonCard() {
  return (
    <div style={{ ...s.card, animation: 'shimmer 1.5s infinite', backgroundImage: 'linear-gradient(90deg, #0f0f1c 25%, #14142a 50%, #0f0f1c 75%)', backgroundSize: '200% 100%' }}>
      <div style={{ height: 200 }} />
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: 24 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#f0f0ff', marginBottom: 4 },
  subtitle: { color: '#505078', fontSize: 14 },
  createBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', background: 'linear-gradient(135deg, #6c47ff, #5038cc)', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 14, fontFamily: 'Syne, sans-serif' },
  filtersRow: { display: 'flex', flexDirection: 'column', gap: 12 },
  searchWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIcon: { position: 'absolute', left: 14 },
  searchInput: { width: '100%', maxWidth: 380, background: '#0f0f1c', border: '1px solid #1e1e38', borderRadius: 10, padding: '11px 14px 11px 40px', color: '#f0f0ff', fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif' },
  filterChips: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  chip: { padding: '6px 14px', borderRadius: 20, background: '#0f0f1c', border: '1px solid #1e1e38', color: '#9090bb', fontSize: 12, fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s', fontFamily: 'DM Sans, sans-serif' },
  chipActive: { background: 'rgba(108,71,255,0.1)', color: '#a080ff', borderColor: 'rgba(108,71,255,0.3)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  card: { background: '#0f0f1c', border: '1px solid #1e1e38', borderRadius: 14, overflow: 'hidden', transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s', animation: 'fadeUp 0.4s ease both', cursor: 'pointer', display: 'block' },
  cardBody: { padding: '18px' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  catBadge: { fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' },
  statusBadge: { fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' },
  cardTitle: { fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: '#f0f0ff', marginBottom: 8, lineHeight: 1.4 },
  cardDesc: { color: '#9090bb', fontSize: 13, lineHeight: 1.6, marginBottom: 14 },
  cardMeta: { display: 'flex', flexDirection: 'column', gap: 7 },
  metaRow: { display: 'flex', alignItems: 'center', gap: 7, color: '#9090bb', fontSize: 12 },
  progressBar: { flex: 1, height: 4, background: '#1e1e38', borderRadius: 2, overflow: 'hidden', maxWidth: 80 },
  progressFill: { height: '100%', borderRadius: 2, transition: 'width 0.3s' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTop: '1px solid #1e1e38' },
  organizerText: { color: '#505078', fontSize: 12 },
  registeredBadge: { fontSize: 11, fontWeight: 700, color: '#00e5a0', background: 'rgba(0,229,160,0.1)', padding: '3px 10px', borderRadius: 20 },
  empty: { textAlign: 'center', padding: '60px 20px', color: '#505078' },
};
