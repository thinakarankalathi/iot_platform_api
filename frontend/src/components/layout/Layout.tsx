import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../context/authStore';
import {
  LayoutDashboard, Activity, History, FileDown,
  Settings, Shield, LogOut, ChevronRight, Radio
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/live', label: 'Live Data', icon: Activity },
  { to: '/historical', label: 'Historical', icon: History },
  { to: '/reports', label: 'Reports', icon: FileDown },
  { to: '/config', label: 'Configuration', icon: Settings, adminOnly: false },
  { to: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, clearAuth, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0a0f1e', color: '#e2e8f0', fontFamily: "'DM Mono', monospace" }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: '#0d1424', borderRight: '1px solid #1e2d4a',
        display: 'flex', flexDirection: 'column', flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid #1e2d4a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Radio size={16} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.05em', color: '#fff' }}>IOT PLATFORM</div>
              <div style={{ fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em' }}>MONITOR & CONTROL</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {navItems.map(({ to, label, icon: Icon, adminOnly }) => {
            if (adminOnly && !isAdmin()) return null;
            const active = location.pathname.startsWith(to);
            return (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 20px', textDecoration: 'none',
                color: active ? '#00d4ff' : '#6b8ab0',
                background: active ? 'rgba(0, 212, 255, 0.08)' : 'transparent',
                borderLeft: active ? '2px solid #00d4ff' : '2px solid transparent',
                fontSize: 12, letterSpacing: '0.04em', fontWeight: active ? 600 : 400,
                transition: 'all 0.15s'
              }}>
                <Icon size={15} />
                {label}
                {active && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #1e2d4a' }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>{user?.username}</div>
            <div style={{ fontSize: 10, color: '#4a6fa5', marginTop: 2 }}>
              {user?.roles.join(' · ')}
            </div>
          </div>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'transparent', border: '1px solid #1e2d4a',
            color: '#6b8ab0', cursor: 'pointer', padding: '7px 12px',
            borderRadius: 6, fontSize: 11, width: '100%', letterSpacing: '0.04em'
          }}>
            <LogOut size={12} />
            SIGN OUT
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {children}
      </main>
    </div>
  );
};
