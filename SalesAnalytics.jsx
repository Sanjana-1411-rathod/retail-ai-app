import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, ScatterChart, Scatter, ZAxis } from 'recharts';

const fmt = (n) => n >= 100000 ? '₹' + (n / 100000).toFixed(1) + 'L' : n >= 1000 ? '₹' + (n / 1000).toFixed(1) + 'K' : '₹' + n;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ color: 'var(--text2)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || 'var(--accent)', fontWeight: 600 }}>
          {p.name}: {p.value?.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export default function SalesAnalytics({ salesData }) {
  const [filterGroup, setFilterGroup] = useState('All');

  const groups = useMemo(() => ['All', ...Array.from(new Set(salesData.map(r => r.group))).sort()], [salesData]);

  const filtered = useMemo(() =>
    filterGroup === 'All' ? salesData : salesData.filter(r => r.group === filterGroup),
    [salesData, filterGroup]);

  // Revenue by category per day
  const dailyRevenue = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      if (!r.date) return;
      const d = r.date;
      map[d] = (map[d] || 0) + r.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => {
        const [ad, am, ay] = a.split('/'); const [bd, bm, by] = b.split('/');
        return new Date(ay, am - 1, ad) - new Date(by, bm - 1, bd);
      })
      .map(([date, value]) => ({ date, value: Math.round(value) }));
  }, [filtered]);

  // Category breakdown table
  const categoryStats = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      const cat = r.category || 'Unknown';
      if (!map[cat]) map[cat] = { revenue: 0, qty: 0, count: 0, mrpTotal: 0 };
      map[cat].revenue += r.amount;
      map[cat].qty += r.qty;
      map[cat].count += 1;
      map[cat].mrpTotal += r.mrp;
    });
    return Object.entries(map)
      .map(([cat, v]) => ({
        cat, revenue: Math.round(v.revenue), qty: v.qty,
        count: v.count, avgMrp: Math.round(v.mrpTotal / v.count),
        avgSale: Math.round(v.revenue / v.count),
      }))
      .sort((a, b) => b.revenue - a.revenue).slice(0, 15);
  }, [filtered]);

  // Daily qty
  const dailyQty = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      if (!r.date) return;
      map[r.date] = (map[r.date] || 0) + r.qty;
    });
    return Object.entries(map)
      .sort(([a], [b]) => {
        const [ad, am, ay] = a.split('/'); const [bd, bm, by] = b.split('/');
        return new Date(ay, am - 1, ad) - new Date(by, bm - 1, bd);
      })
      .slice(0, 30)
      .map(([date, value]) => ({ date: date.slice(0, 5), value }));
  }, [filtered]);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Sales <span style={{ color: 'var(--accent)' }}>Analytics</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Deep dive into your sales performance</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {groups.map(g => (
            <button key={g} onClick={() => setFilterGroup(g)} style={{
              padding: '6px 14px', borderRadius: 20, border: '1px solid',
              borderColor: filterGroup === g ? 'var(--accent)' : 'var(--border)',
              background: filterGroup === g ? 'rgba(0,229,255,0.1)' : 'transparent',
              color: filterGroup === g ? 'var(--accent)' : 'var(--text2)',
              fontSize: 12, fontFamily: 'var(--font-body)', cursor: 'pointer',
              transition: 'all 0.2s',
            }}>{g === 'All' ? 'All Groups' : g.replace(' WEAR', '').replace(' Wear', '')}</button>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <ChartCard title="Daily Revenue Trend" sub={`${filtered.length} transactions`}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text2)', fontSize: 9 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => v.slice(0, 5)} interval={10} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false}
                tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="value" name="Revenue ₹" stroke="var(--accent)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Daily Units Sold (last 30 days)" sub="Quantity trend">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyQty} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text2)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Units" fill="var(--accent2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Category Table */}
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
      }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>Category Performance Table</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Top 15 categories by revenue</div>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg3)' }}>
                {['Category', 'Revenue', 'Qty Sold', 'Transactions', 'Avg MRP', 'Avg Sale Price'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categoryStats.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px', fontWeight: 500, fontSize: 13 }}>{row.cat}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--accent)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{fmt(row.revenue)}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{row.qty}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{row.count}</td>
                  <td style={{ padding: '12px 16px' }}>₹{row.avgMrp}</td>
                  <td style={{ padding: '12px 16px', color: row.avgSale < row.avgMrp ? 'var(--accent4)' : 'var(--danger)' }}>₹{row.avgSale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, sub, children }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}
