import React, { useState } from 'react';
import { Settings2, Database, Key, Info } from 'lucide-react';

export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 700 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>
          <span style={{ color: 'var(--accent)' }}>Settings</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Configure your RetailIQ application</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Section title="AI Configuration" icon={Key}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Anthropic API Key</label>
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-api03-..."
              style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none' }} />
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 6 }}>
              Used for the AI Assistant feature. Get a key at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>console.anthropic.com</a>
            </div>
          </div>
          <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} style={{
            padding: '9px 20px', borderRadius: 10, border: 'none',
            background: saved ? 'var(--accent4)' : 'var(--accent)', color: '#000',
            fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 13,
            transition: 'background 0.3s',
          }}>
            {saved ? '✓ Saved!' : 'Save Settings'}
          </button>
        </Section>

        <Section title="Data Sources" icon={Database}>
          <div style={{ display: 'grid', gap: 12 }}>
            <FileInfo name="Sales Data" file="sales_data.csv" desc="4,639 transactions · Jan–Mar 2024" color="var(--accent)" />
            <FileInfo name="Stock Data" file="stock_data.csv" desc="11,938 inventory items" color="var(--accent2)" />
          </div>
        </Section>

        <Section title="About" icon={Info}>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
            <div><strong style={{ color: 'var(--text)' }}>RetailIQ</strong> — AI Powered Smart Retail Management System</div>
            <div>Version 1.0.0 · Built with React, Recharts, Claude AI</div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: 'var(--text)' }}>Features:</strong>
              <ul style={{ paddingLeft: 16, marginTop: 4 }}>
                <li>Real-time dashboard with KPIs and charts</li>
                <li>Sales analytics with category/brand drill-down</li>
                <li>Inventory management with search & filters</li>
                <li>Smart alerts for low stock and anomalies</li>
                <li>GenAI-powered retail assistant (Claude API)</li>
              </ul>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Icon size={16} color="var(--accent)" />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{title}</span>
      </div>
      <div style={{ padding: '18px 20px' }}>{children}</div>
    </div>
  );
}

function FileInfo({ name, file, desc, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: 'var(--bg3)', borderRadius: 10 }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{name}</div>
        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{desc}</div>
      </div>
      <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: `${color}15`, color, fontWeight: 600, fontFamily: 'var(--font-display)' }}>{file}</span>
    </div>
  );
}
