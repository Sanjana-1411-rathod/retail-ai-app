import React, { useState, useRef, useEffect } from 'react';
import { Send, BrainCircuit, Sparkles, User, RefreshCw } from 'lucide-react';

const SUGGESTIONS = [
  "Which category has the highest revenue in Q1?",
  "What are the top 5 brands by sales amount?",
  "Which items need urgent restocking?",
  "Analyze the margin percentage across categories",
  "Give me a weekly sales summary",
  "Which brand has the most stock left?",
  "Compare GENTS WEAR vs GIRLS WEAR performance",
  "What is the average selling price vs MRP?",
];

export default function AIAssistant({ salesData, stockData }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hello! I'm your **RetailIQ AI Assistant** powered by Claude. I have full access to your retail data — 4,639 sales transactions and 11,938 stock items from Q1 2024.\n\nAsk me anything about your sales, inventory, trends, or business insights!"
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Build context summary from real data
  const buildContext = () => {
    const totalRevenue = salesData.reduce((s, r) => s + r.amount, 0);
    const totalQty = salesData.reduce((s, r) => s + r.qty, 0);

    const revenueByGroup = {};
    salesData.forEach(r => { revenueByGroup[r.group] = (revenueByGroup[r.group] || 0) + r.amount; });

    const brandRevenue = {};
    salesData.forEach(r => { brandRevenue[r.brand] = (brandRevenue[r.brand] || 0) + r.amount; });
    const top10Brands = Object.entries(brandRevenue).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const stockByGroup = {};
    stockData.forEach(r => { stockByGroup[r.group] = (stockByGroup[r.group] || 0) + r.stock; });
    const lowStockCount = stockData.filter(r => r.stock <= 2 && r.stock > 0).length;
    const outOfStock = stockData.filter(r => r.stock === 0).length;

    const revenueByMonth = {};
    salesData.forEach(r => {
      if (!r.date) return;
      const parts = r.date.split('/');
      const m = parts[1] + '/' + parts[2];
      revenueByMonth[m] = (revenueByMonth[m] || 0) + r.amount;
    });

    return `You are an expert retail business analyst AI assistant for RetailIQ. You have access to the following real retail data from Q1 2024 (January to March 2024):

SALES SUMMARY:
- Total Transactions: ${salesData.length.toLocaleString()}
- Total Revenue: ₹${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
- Total Units Sold: ${totalQty.toLocaleString()}
- Average Transaction Value: ₹${(totalRevenue / salesData.length).toFixed(0)}
- Unique Brands: ${new Set(salesData.map(r => r.brand)).size}
- Date Range: 01/01/2024 to 31/03/2024

REVENUE BY MARKETING GROUP:
${Object.entries(revenueByGroup).sort((a, b) => b[1] - a[1]).map(([g, v]) => `- ${g}: ₹${Math.round(v).toLocaleString()}`).join('\n')}

MONTHLY REVENUE TREND:
${Object.entries(revenueByMonth).map(([m, v]) => `- ${m}: ₹${Math.round(v).toLocaleString()}`).join('\n')}

TOP 10 BRANDS BY REVENUE:
${top10Brands.map(([b, v]) => `- ${b}: ₹${Math.round(v).toLocaleString()}`).join('\n')}

INVENTORY SUMMARY:
- Total Stock Items: ${stockData.length.toLocaleString()}
- Total Stock Units: ${stockData.reduce((s, r) => s + r.stock, 0).toLocaleString()}
- Low Stock Items (≤2 units): ${lowStockCount}
- Out of Stock Items: ${outOfStock}

STOCK BY GROUP:
${Object.entries(stockByGroup).sort((a, b) => b[1] - a[1]).map(([g, v]) => `- ${g}: ${v} units`).join('\n')}

Answer questions clearly and concisely. Use bullet points and numbers where helpful. Always refer to actual data values. Give actionable business insights when relevant.`;
  };

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    if (!apiKey.trim()) { setShowKeyInput(true); return; }

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const systemPrompt = buildContext();
      const conversationHistory = messages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }));

      conversationHistory.push({ role: 'user', content: userMsg });

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: systemPrompt,
          messages: conversationHistory,
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      const reply = data.content?.[0]?.text || 'No response received.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = (text) => {
    // Simple markdown-like rendering
    return text
      .split('\n')
      .map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**')) {
          return <div key={i} style={{ fontWeight: 700, color: 'var(--text)', marginTop: 4 }}>{line.replace(/\*\*/g, '')}</div>;
        }
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <div key={i} style={{ paddingLeft: 12, color: 'var(--text)', marginTop: 2 }}>• {line.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}</div>;
        }
        const bold = line.replace(/\*\*(.*?)\*\*/g, (_, m) => `<b>${m}</b>`);
        return <div key={i} style={{ marginTop: line ? 2 : 6 }} dangerouslySetInnerHTML={{ __html: bold || '&nbsp;' }} />;
      });
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: 16, flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>
              AI <span style={{ color: 'var(--accent)' }}>Assistant</span>
            </h1>
            <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Ask anything about your retail data — powered by Claude AI</p>
          </div>
          <button onClick={() => setShowKeyInput(!showKeyInput)} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
            borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg2)',
            color: apiKey ? 'var(--accent4)' : 'var(--text2)', cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-body)',
          }}>
            <Sparkles size={14} />
            {apiKey ? '✓ API Key Set' : 'Set API Key'}
          </button>
        </div>

        {showKeyInput && (
          <div style={{ marginTop: 12, background: 'var(--bg2)', border: '1px solid var(--accent)30', borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>
              Enter your Anthropic API key to enable AI chat. Get one at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>console.anthropic.com</a>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
                placeholder="sk-ant-api03-..."
                style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-body)', outline: 'none' }} />
              <button onClick={() => setShowKeyInput(false)} style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: 'var(--accent)', color: '#000', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Save</button>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, flexShrink: 0 }}>
        {SUGGESTIONS.slice(0, 4).map((s, i) => (
          <button key={i} onClick={() => sendMessage(s)} style={{
            padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)',
            background: 'var(--bg2)', color: 'var(--text2)', fontSize: 12,
            cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text2)'; }}>
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: 14, minHeight: 0,
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex', gap: 10, marginBottom: 20,
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user' ? 'var(--accent2)' : 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {msg.role === 'user' ? <User size={16} color="#fff" /> : <BrainCircuit size={16} color="#fff" />}
            </div>
            <div style={{
              maxWidth: '75%', padding: '12px 16px', borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
              background: msg.role === 'user' ? 'var(--accent2)' : 'var(--bg3)',
              border: `1px solid ${msg.role === 'user' ? 'var(--accent2)' : 'var(--border)'}`,
              fontSize: 13.5, lineHeight: 1.6, color: 'var(--text)',
            }}>
              {renderMessage(msg.content)}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BrainCircuit size={16} color="#fff" />
            </div>
            <div style={{ padding: '12px 16px', borderRadius: '4px 18px 18px 18px', background: 'var(--bg3)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0, 0.2, 0.4].map((d, i) => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: `pulse 1.2s ${d}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder={apiKey ? "Ask about your sales, inventory, trends..." : "Set your API key above to start chatting..."}
          disabled={!apiKey}
          style={{
            flex: 1, padding: '12px 16px', borderRadius: 12,
            border: '1px solid var(--border)', background: 'var(--bg2)',
            color: 'var(--text)', fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none',
            opacity: apiKey ? 1 : 0.5,
          }} />
        <button onClick={() => sendMessage()} disabled={!apiKey || !input.trim() || loading} style={{
          padding: '12px 18px', borderRadius: 12, border: 'none',
          background: apiKey && input.trim() && !loading ? 'var(--accent)' : 'var(--bg3)',
          color: apiKey && input.trim() && !loading ? '#000' : 'var(--text3)',
          cursor: apiKey && input.trim() && !loading ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s', display: 'flex', alignItems: 'center',
        }}>
          {loading ? <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
}
