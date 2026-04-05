import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Zap, LayoutDashboard, Calendar, Users, User, LogOut, Menu, X, PlusCircle, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/events', icon: <Calendar size={18} />, label: 'Events' },
  { to: '/attendance', icon: <Users size={18} />, label: 'My Attendance' },
  { to: '/profile', icon: <User size={18} />, label: 'Profile' },
];

const organizerItems = [
  { to: '/events/create', icon: <PlusCircle size={18} />, label: 'Create Event', accent: true },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path));

  const Sidebar = () => (
    <aside style={s.sidebar}>
      {/* Logo */}
      <div style={s.logo}>
        <div style={s.logoIcon}><Zap size={20} color="#fff" /></div>
        <span style={s.logoText}>CampusHub</span>
      </div>

      {/* User pill */}
      <div style={s.userPill}>
        <div style={s.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <div>
          <div style={s.userName}>{user?.name}</div>
          <div style={s.userRole}>{user?.role}</div>
        </div>
        <div style={{ ...s.roleBadge, background: user?.role === 'organizer' ? 'rgba(0,212,255,0.1)' : 'rgba(108,71,255,0.1)', color: user?.role === 'organizer' ? '#00d4ff' : '#a080ff' }}>
          {user?.role === 'organizer' ? '📋' : '🎓'}
        </div>
      </div>

      <div style={s.divider} />

      {/* Nav */}
      <nav style={s.nav}>
        <div style={s.navSection}>NAVIGATION</div>
        {navItems.map(item => (
          <Link key={item.to} to={item.to} style={{ ...s.navItem, ...(isActive(item.to) ? s.navItemActive : {}) }}
            onClick={() => setMobileOpen(false)}>
            <span style={{ color: isActive(item.to) ? '#6c47ff' : '#505078', display: 'flex' }}>{item.icon}</span>
            {item.label}
            {isActive(item.to) && <div style={s.activeBar} />}
          </Link>
        ))}

        {(user?.role === 'organizer' || user?.role === 'admin') && (
          <>
            <div style={{ ...s.navSection, marginTop: 20 }}>ORGANIZER</div>
            {organizerItems.map(item => (
              <Link key={item.to} to={item.to} style={{ ...s.navItem, ...(isActive(item.to) ? s.navItemActive : {}), ...(item.accent ? s.navItemAccent : {}) }}
                onClick={() => setMobileOpen(false)}>
                <span style={{ color: isActive(item.to) ? '#6c47ff' : item.accent ? '#6c47ff' : '#505078', display: 'flex' }}>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div style={{ flex: 1 }} />

      <button onClick={handleLogout} style={s.logoutBtn}>
        <LogOut size={16} />
        Sign out
      </button>
    </aside>
  );

  return (
    <div style={s.layout}>
      {/* Desktop sidebar */}
      <div style={s.sidebarWrap}>
        <Sidebar />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div style={s.overlay} onClick={() => setMobileOpen(false)}>
          <div style={s.mobileSidebar} onClick={e => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main */}
      <main style={s.main}>
        {/* Mobile topbar */}
        <div style={s.topbar}>
          <button onClick={() => setMobileOpen(true)} style={s.menuBtn}><Menu size={22} /></button>
          <div style={s.logo}>
            <div style={s.logoIcon}><Zap size={18} color="#fff" /></div>
            <span style={s.logoText}>CampusHub</span>
          </div>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.content}>{children}</div>
      </main>
    </div>
  );
}

const s = {
  layout: { display:'flex', minHeight:'100vh', background:'#070711' },
  sidebarWrap: { display:'none', '@media(minWidth:768px)': { display:'flex' } },
  sidebar: { width:240, background:'#0a0a18', borderRight:'1px solid #1e1e38', display:'flex', flexDirection:'column', padding:'24px 16px', height:'100vh', position:'sticky', top:0, flexShrink:0 },
  logo: { display:'flex', alignItems:'center', gap:10, marginBottom:24, padding:'0 8px' },
  logoIcon: { width:32, height:32, borderRadius:8, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  logoText: { fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:17, color:'#f0f0ff' },
  userPill: { background:'#14142a', border:'1px solid #1e1e38', borderRadius:12, padding:'12px', display:'flex', alignItems:'center', gap:10, marginBottom:16 },
  avatar: { width:36, height:36, borderRadius:10, background:'linear-gradient(135deg, #6c47ff, #00d4ff)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne, sans-serif', fontWeight:800, fontSize:16, color:'#fff', flexShrink:0 },
  userName: { fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:13, color:'#f0f0ff', maxWidth:100, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  userRole: { color:'#505078', fontSize:11, textTransform:'capitalize' },
  roleBadge: { marginLeft:'auto', padding:'3px 6px', borderRadius:6, fontSize:14 },
  divider: { height:1, background:'#1e1e38', margin:'4px 0 12px' },
  nav: { display:'flex', flexDirection:'column', gap:2 },
  navSection: { color:'#303055', fontSize:10, fontWeight:700, letterSpacing:'0.08em', padding:'0 8px', marginBottom:6, marginTop:4 },
  navItem: { display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, color:'#9090bb', fontSize:14, fontWeight:500, transition:'all 0.15s', position:'relative', fontFamily:'DM Sans, sans-serif' },
  navItemActive: { background:'rgba(108,71,255,0.08)', color:'#f0f0ff', fontWeight:600 },
  navItemAccent: { color:'#a080ff' },
  activeBar: { position:'absolute', right:0, top:'50%', transform:'translateY(-50%)', width:3, height:20, background:'#6c47ff', borderRadius:2 },
  logoutBtn: { display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, background:'none', border:'none', color:'#505078', cursor:'pointer', fontSize:14, fontWeight:500, fontFamily:'DM Sans, sans-serif', transition:'all 0.15s', width:'100%' },
  main: { flex:1, display:'flex', flexDirection:'column', overflow:'hidden' },
  topbar: { display:'none', background:'#0a0a18', borderBottom:'1px solid #1e1e38', padding:'16px 20px', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:10 },
  menuBtn: { background:'none', border:'none', color:'#f0f0ff', cursor:'pointer', padding:4, display:'flex' },
  content: { flex:1, padding:'32px', overflow:'auto', maxWidth:1200, width:'100%', margin:'0 auto' },
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:100, display:'flex' },
  mobileSidebar: { height:'100vh', overflowY:'auto' },
};

// Inject media query for sidebar visibility
const styleEl = document.createElement('style');
styleEl.textContent = `
  @media (min-width: 768px) {
    [data-sidebar-wrap] { display: flex !important; }
    [data-topbar] { display: none !important; }
    [data-content] { padding: 32px !important; }
  }
  @media (max-width: 767px) {
    [data-sidebar-desktop] { display: none !important; }
    [data-topbar] { display: flex !important; }
    [data-content] { padding: 16px !important; }
  }
`;
document.head.appendChild(styleEl);
