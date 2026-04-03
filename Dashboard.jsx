import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import { DollarSign, Package, ShoppingCart, TrendingUp, AlertCircle, Tag } from 'lucide-react';
import { aggregateByGroup, aggregateByBrand, aggregateByMonth, getKPIs } from '../utils/dataUtils';

const COLORS = ['#00e5ff', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6'];

const fmt = (n) => n >= 100000 ? '₹' + (n / 100000).toFixed(1) + 'L' : n >= 1000 ? '₹' + (n / 1000).toFixed(1) + 'K' : '₹' + n;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ color: 'var(--text2)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? fmt(p.value) : p.value}
        </div>
      ))}
    </div>
  );
};

export default function Dashboard({ salesData, stockData }) {
  const kpis = useMemo(() => getKPIs(salesData, stockData), [salesData, stockData]);
  const byGroup = useMemo(() => aggregateByGroup(salesData), [salesData]);
  const byBrand = useMemo(() => aggregateByBrand(salesData, 8), [salesData]);
  const byMonth = useMemo(() => aggregateByMonth(salesData), [salesData]);

  const stockByGroup = useMemo(() => {
    const map = {};
    stockData.forEach(r => { map[r.group] = (map[r.group] || 0) + r.stock; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [stockData]);

  const margin = useMemo(() => salesData.map(r => ({
    margin: r.mrp > 0 ? ((r.mrp - r.amount) / r.mrp * 100).toFixed(1) : 0,
    group: r.group,
  })), [salesData]);

  const avgMarginByGroup = useMemo(() => {
    const map = {};
    const cnt = {};
    margin.forEach(r => {
      map[r.group] = (map[r.group] || 0) + parseFloat(r.margin);
      cnt[r.group] = (cnt[r.group] || 0) + 1;
    });
    return Object.entries(map).map(([name, v]) => ({ name, value: parseFloat((v / cnt[name]).toFixed(1)) }))
      .sort((a, b) => b.value - a.value);
  }, [margin]);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>
          Retail Intelligence <span style={{ color: 'var(--accent)' }}>Dashboard</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Q1 2024 · Jan – Mar · Real data from your store</p>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <KPICard title="Total Revenue" value={fmt(kpis.totalRevenue)} sub="Q1 2024" icon={DollarSign} color="var(--accent)" />
        <KPICard title="Total Transactions" value={kpis.totalItems.toLocaleString()} sub="Sales entries" icon={ShoppingCart} color="var(--accent2)" />
        <KPICard title="Avg Order Value" value={fmt(Math.round(kpis.avgOrderValue))} sub="Per transaction" icon={TrendingUp} color="var(--accent4)" />
        <KPICard title="Active Brands" value={kpis.uniqueBrands} sub="Across all groups" icon={Tag} color="var(--accent3)" />
        <KPICard title="Total Stock Units" value={kpis.totalStockUnits.toLocaleString()} sub="Across all groups" icon={Package} color="#3b82f6" />
        <KPICard title="Low Stock Items" value={kpis.lowStock.toLocaleString()} sub="Needs restocking" icon={AlertCircle} color="var(--danger)" />
      </div>

      {/* Row 1: Revenue by Month + by Category */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <ChartCard title="Monthly Revenue Trend" sub="Jan–Mar 2024">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byMonth} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 100000).toFixed(0) + 'L'} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Revenue" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue by Category" sub="Marketing group breakdown">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byGroup} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value">
                {byGroup.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} formatter={(v) => fmt(v)} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text2)', fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2: Top Brands + Stock + Margin */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
        <ChartCard title="Top 8 Brands by Revenue" sub="Ranked by sales amount">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={byBrand} layout="vertical" barCategoryGap="25%">
              <XAxis type="number" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text)', fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Revenue" radius={[0, 6, 6, 0]}>
                {byBrand.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Stock by Category" sub="Current inventory units">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={stockByGroup} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 9 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Stock Units" fill="var(--accent2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Avg Margin % by Category" sub="MRP vs selling price">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={avgMarginByGroup} layout="vertical" barCategoryGap="25%">
              <XAxis type="number" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => v + '%'} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text)', fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Margin %" radius={[0, 6, 6, 0]}>
                {avgMarginByGroup.map((e, i) => <Cell key={i} fill={e.value > 20 ? 'var(--accent4)' : e.value > 10 ? 'var(--accent3)' : 'var(--danger)'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, sub, children }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '20px',
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}
