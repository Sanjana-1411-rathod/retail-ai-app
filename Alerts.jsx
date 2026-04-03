import React, { useMemo } from 'react';
import { AlertTriangle, TrendingDown, Package, CheckCircle, XCircle } from 'lucide-react';

export default function Alerts({ salesData, stockData }) {
  const lowStockAlerts = useMemo(() => {
    return stockData.filter(r => r.stock <= 2 && r.stock > 0)
      .sort((a, b) => a.stock - b.stock).slice(0, 30);
  }, [stockData]);

  const outOfStockAlerts = useMemo(() => {
    return stockData.filter(r => r.stock === 0).slice(0, 20);
  }, [stockData]);

  // High discount items (MRP vs sale price gap > 30%)
  const highDiscountItems = useMemo(() => {
    return salesData.filter(r => r.mrp > 0 && ((r.mrp - r.amount) / r.mrp) > 0.35)
      .map(r => ({ ...r, discount: Math.round((r.mrp - r.amount) / r.mrp * 100) }))
      .sort((a, b) => b.discount - a.discount).slice(0, 20);
  }, [salesData]);

  // Slow movers: categories with very few transactions
  const slowMovers = useMemo(() => {
    const map = {};
    salesData.forEach(r => { map[r.category] = (map[r.category] || 0) + 1; });
    return Object.entries(map).filter(([_, v]) => v <= 3)
      .map(([cat, count]) => ({ cat, count })).sort((a, b) => a.count - b.count).slice(0, 15);
  }, [salesData]);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>
          Smart <span style={{ color: 'var(--accent)' }}>Alerts</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>AI-detected anomalies and action items</p>
      </div>

      {/* Summary badges */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <AlertBadge icon={XCircle} color="var(--danger)" count={outOfStockAlerts.length} label="Out of Stock" />
        <AlertBadge icon={AlertTriangle} color="var(--accent3)" count={lowStockAlerts.length} label="Low Stock" />
        <AlertBadge icon={TrendingDown} color="var(--accent2)" count={highDiscountItems.length} label="High Discount" />
        <AlertBadge icon={Package} color="var(--text3)" count={slowMovers.length} label="Slow Movers" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Out of Stock */}
        <AlertCard title="Out of Stock Items" icon={XCircle} color="var(--danger)" count={outOfStockAlerts.length}>
          {outOfStockAlerts.map((r, i) => (
            <AlertRow key={i} primary={r.name} secondary={`${r.brand} · ${r.group}`} badge="OUT" badgeColor="var(--danger)" />
          ))}
        </AlertCard>

        {/* Low Stock */}
        <AlertCard title="Low Stock (≤ 2 units)" icon={AlertTriangle} color="var(--accent3)" count={lowStockAlerts.length}>
          {lowStockAlerts.map((r, i) => (
            <AlertRow key={i} primary={r.name} secondary={`${r.brand} · ${r.size}`} badge={`${r.stock} left`} badgeColor="var(--accent3)" />
          ))}
        </AlertCard>

        {/* High Discount */}
        <AlertCard title="High Discount Sales (>35% off MRP)" icon={TrendingDown} color="var(--accent2)" count={highDiscountItems.length}>
          {highDiscountItems.map((r, i) => (
            <AlertRow key={i} primary={`${r.brand} · ${r.category}`} secondary={`MRP ₹${r.mrp} → Sold ₹${r.amount}`} badge={`${r.discount}% off`} badgeColor="var(--accent2)" />
          ))}
        </AlertCard>

        {/* Slow Movers */}
        <AlertCard title="Slow Moving Categories (≤3 sales)" icon={Package} color="var(--text2)" count={slowMovers.length}>
          {slowMovers.map((r, i) => (
            <AlertRow key={i} primary={r.cat.replace('<', '').replace('>', '')} secondary="Low transaction count" badge={`${r.count} sales`} badgeColor="var(--text3)" />
          ))}
        </AlertCard>
      </div>
    </div>
  );
}

function AlertBadge({ icon: Icon, color, count, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 16px', borderRadius: 20,
      border: `1px solid ${color}40`, background: `${color}10`,
    }}>
      <Icon size={14} color={color} />
      <span style={{ fontWeight: 700, color, fontFamily: 'var(--font-display)', fontSize: 15 }}>{count}</span>
      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
    </div>
  );
}

function AlertCard({ title, icon: Icon, color, count, children }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={16} color={color} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{title}</span>
        </div>
        <span style={{ fontSize: 12, background: `${color}20`, color, padding: '2px 10px', borderRadius: 20, fontWeight: 700 }}>{count}</span>
      </div>
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
}

function AlertRow({ primary, secondary, badge, badgeColor }) {
  return (
    <div style={{
      padding: '10px 18px', borderBottom: '1px solid var(--border)',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      transition: 'background 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }}>{primary}</div>
        <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 1 }}>{secondary}</div>
      </div>
      <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: `${badgeColor}20`, color: badgeColor, fontWeight: 600, whiteSpace: 'nowrap', marginLeft: 8 }}>{badge}</span>
    </div>
  );
}
