import React from 'react';
import { LayoutDashboard, Package, TrendingUp, BrainCircuit, AlertTriangle, Settings, Sparkles } from 'lucide-react';

const navItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'sales', icon: TrendingUp, label: 'Sales Analytics' },
  { id: 'inventory', icon: Package, label: 'Inventory' },
  { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
  { id: 'ai', icon: BrainCircuit, label: 'AI Assistant' },
];

export default function Sidebar({ active, setActive }) {
  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: 'var(--bg2)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', padding: '0', position: 'fixed',
      left: 0, top: 0, bottom: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Sparkles size={18} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, letterSpacing: '-0.5px', color: 'var(--text)' }}>RetailIQ</div>
            <div style={{ fontSize: 10, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 500 }}>AI Powered</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 600, padding: '0 8px', marginBottom: 8 }}>Main Menu</div>
        {navItems.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => setActive(id)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10, border: 'none',
            background: active === id ? 'linear-gradient(90deg, rgba(0,229,255,0.12), rgba(124,58,237,0.08))' : 'transparent',
            color: active === id ? 'var(--accent)' : 'var(--text2)',
            fontFamily: 'var(--font-body)', fontWeight: active === id ? 600 : 400,
            fontSize: 13.5, cursor: 'pointer', marginBottom: 2,
            borderLeft: active === id ? '2px solid var(--accent)' : '2px solid transparent',
            transition: 'all 0.2s',
          }}>
            <Icon size={17} />
            {label}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <button onClick={() => setActive('settings')} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10, border: 'none',
          background: active === 'settings' ? 'rgba(0,229,255,0.08)' : 'transparent',
          color: active === 'settings' ? 'var(--accent)' : 'var(--text2)',
          fontFamily: 'var(--font-body)', fontSize: 13.5, cursor: 'pointer',
        }}>
          <Settings size={17} />Settings
        </button>
        <div style={{ padding: '12px', marginTop: 8, background: 'var(--bg3)', borderRadius: 10, fontSize: 11, color: 'var(--text2)' }}>
          <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 2 }}>Data Period</div>
          Jan – Mar 2024<br />
          <span style={{ color: 'var(--accent4)' }}>● Live</span>
        </div>
      </div>
    </aside>
  );
}
