import React from 'react';

export default function KPICard({ title, value, sub, icon: Icon, color = 'var(--accent)', trend }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '20px 22px',
      animation: 'fadeIn 0.4s ease both',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* glow bg */}
      <div style={{
        position: 'absolute', top: -20, right: -20, width: 80, height: 80,
        borderRadius: '50%', background: color, opacity: 0.07, filter: 'blur(20px)',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: 8 }}>{title}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--text)', lineHeight: 1, marginBottom: 6 }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: trend > 0 ? 'var(--accent4)' : trend < 0 ? 'var(--danger)' : 'var(--text2)' }}>
            {trend !== undefined && (trend > 0 ? '↑ ' : '↓ ')}{sub}
          </div>}
        </div>
        <div style={{
          width: 42, height: 42, borderRadius: 12,
          background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `1px solid ${color}30`,
        }}>
          {Icon && <Icon size={20} color={color} />}
        </div>
      </div>
    </div>
  );
}
