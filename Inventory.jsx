import React, { useMemo, useState } from 'react';
import { Search, Package, Filter } from 'lucide-react';

export default function Inventory({ stockData }) {
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('All');
  const [sortBy, setSortBy] = useState('stock_asc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const groups = useMemo(() => ['All', ...Array.from(new Set(stockData.map(r => r.group))).sort()], [stockData]);

  const filtered = useMemo(() => {
    let d = stockData;
    if (filterGroup !== 'All') d = d.filter(r => r.group === filterGroup);
    if (search.trim()) {
      const q = search.toLowerCase();
      d = d.filter(r => (r.name || '').toLowerCase().includes(q) || (r.brand || '').toLowerCase().includes(q) || (r.category || '').toLowerCase().includes(q));
    }
    if (sortBy === 'stock_asc') d = [...d].sort((a, b) => a.stock - b.stock);
    else if (sortBy === 'stock_desc') d = [...d].sort((a, b) => b.stock - a.stock);
    else if (sortBy === 'value_desc') d = [...d].sort((a, b) => b.stockValue - a.stockValue);
    else if (sortBy === 'mrp_desc') d = [...d].sort((a, b) => b.mrp - a.mrp);
    return d;
  }, [stockData, search, filterGroup, sortBy]);

  const paged = useMemo(() => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filtered, page]);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  // Stats
  const stats = useMemo(() => {
    const total = filtered.reduce((s, r) => s + r.stock, 0);
    const lowStock = filtered.filter(r => r.stock <= 2).length;
    const outOfStock = filtered.filter(r => r.stock === 0).length;
    const healthy = filtered.filter(r => r.stock > 5).length;
    return { total, lowStock, outOfStock, healthy };
  }, [filtered]);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>
          Inventory <span style={{ color: 'var(--accent)' }}>Manager</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Track stock levels, filter by group, identify low stock</p>
      </div>

      {/* Mini KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total Units', value: stats.total.toLocaleString(), color: 'var(--accent)' },
          { label: 'Low Stock (≤2)', value: stats.lowStock.toLocaleString(), color: 'var(--danger)' },
          { label: 'Out of Stock', value: stats.outOfStock.toLocaleString(), color: 'var(--accent3)' },
          { label: 'Healthy Stock', value: stats.healthy.toLocaleString(), color: 'var(--accent4)' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px' }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 18px', marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg3)', borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={15} color="var(--text2)" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products, brands, categories..."
            style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 13, width: '100%', fontFamily: 'var(--font-body)' }} />
        </div>
        <select value={filterGroup} onChange={e => { setFilterGroup(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer' }}>
          {groups.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer' }}>
          <option value="stock_asc">Sort: Stock ↑ (Low first)</option>
          <option value="stock_desc">Sort: Stock ↓ (High first)</option>
          <option value="value_desc">Sort: Value ↓</option>
          <option value="mrp_desc">Sort: MRP ↓</option>
        </select>
        <span style={{ fontSize: 12, color: 'var(--text2)' }}>{filtered.length} items</span>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg3)' }}>
                {['Product Name', 'Brand', 'Category', 'Group', 'Size', 'Stock', 'Sale Rate', 'MRP', 'Status'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, color: 'var(--text2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '10px 14px', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }} title={row.name}>{row.name || '—'}</td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text2)' }}>{row.brand}</td>
                  <td style={{ padding: '10px 14px', fontSize: 12 }}>{(row.category || '').replace('<', '').replace('>', '')}</td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text2)' }}>{row.group}</td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text2)' }}>{row.size || '—'}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
                      color: row.stock === 0 ? 'var(--danger)' : row.stock <= 2 ? 'var(--accent3)' : 'var(--accent4)',
                    }}>{row.stock}</span>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: 13 }}>₹{row.saleRate}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text2)' }}>₹{row.mrp}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 600,
                      background: row.stock === 0 ? 'rgba(239,68,68,0.15)' : row.stock <= 2 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                      color: row.stock === 0 ? 'var(--danger)' : row.stock <= 2 ? 'var(--accent3)' : 'var(--accent4)',
                    }}>
                      {row.stock === 0 ? 'Out of Stock' : row.stock <= 2 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>Page {page} of {totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, fontFamily: 'var(--font-body)', fontSize: 13 }}>← Prev</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, fontFamily: 'var(--font-body)', fontSize: 13 }}>Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
