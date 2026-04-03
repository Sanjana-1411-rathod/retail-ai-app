import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SalesAnalytics from './pages/SalesAnalytics';
import Inventory from './pages/Inventory';
import Alerts from './pages/Alerts';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings';
import { loadSalesData, loadStockData } from './utils/dataUtils';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [salesData, setSalesData] = useState([]);
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [s, st] = await Promise.all([loadSalesData(), loadStockData()]);
        setSalesData(s);
        setStockData(st);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const renderPage = () => {
    if (loading) return <Loader />;
    if (error) return <ErrorScreen msg={error} />;
    switch (activePage) {
      case 'dashboard': return <Dashboard salesData={salesData} stockData={stockData} />;
      case 'sales': return <SalesAnalytics salesData={salesData} />;
      case 'inventory': return <Inventory stockData={stockData} />;
      case 'alerts': return <Alerts salesData={salesData} stockData={stockData} />;
      case 'ai': return <AIAssistant salesData={salesData} stockData={stockData} />;
      case 'settings': return <Settings />;
      default: return <Dashboard salesData={salesData} stockData={stockData} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar active={activePage} setActive={setActivePage} />
      <main style={{
        marginLeft: 220, flex: 1, padding: '32px 36px',
        minHeight: '100vh', background: 'var(--bg)',
      }}>
        {renderPage()}
      </main>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16 }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: '3px solid var(--border)',
        borderTop: '3px solid var(--accent)',
        animation: 'spin 1s linear infinite',
      }} />
      <div style={{ color: 'var(--text2)', fontSize: 14 }}>Loading retail data...</div>
    </div>
  );
}

function ErrorScreen({ msg }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12 }}>
      <div style={{ color: 'var(--danger)', fontSize: 18, fontWeight: 700 }}>Failed to load data</div>
      <div style={{ color: 'var(--text2)', fontSize: 13 }}>{msg}</div>
    </div>
  );
}
