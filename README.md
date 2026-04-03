# 🛍️ RetailIQ — AI Powered Smart Retail Management System

A full-featured retail management dashboard built with **React**, **Recharts**, and **Claude AI (GenAI)**.
Uses your real sales and inventory data from Q1 2024.

---

## 📦 Project Structure

```
retail-ai-app/
├── public/
│   ├── index.html
│   ├── sales_data.csv          ← Your sales dataset
│   └── stock_data.csv          ← Your stock/inventory dataset
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   └── KPICard.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx       ← Main KPI dashboard + charts
│   │   ├── SalesAnalytics.jsx  ← Deep sales analysis
│   │   ├── Inventory.jsx       ← Stock browser with search/filter
│   │   ├── Alerts.jsx          ← Smart alerts (low stock, high discount)
│   │   ├── AIAssistant.jsx     ← GenAI chat (Claude API)
│   │   └── Settings.jsx
│   ├── utils/
│   │   └── dataUtils.js        ← CSV parsing & data aggregation
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

---

## 🚀 How to Run the Project

### Prerequisites
- **Node.js** v16 or higher → Download at https://nodejs.org
- **npm** (comes with Node.js)

### Step 1: Install dependencies
Open a terminal in the project folder and run:
```bash
npm install
```

### Step 2: Start the development server
```bash
npm start
```

The app will open automatically at **http://localhost:3000**

---

## 🤖 Enable AI Assistant (GenAI Feature)

The AI Assistant uses the **Anthropic Claude API**:

1. Go to https://console.anthropic.com and sign up
2. Create an API key (starts with `sk-ant-...`)
3. In the app, click **"Set API Key"** on the AI Assistant page
4. Enter your key and click Save
5. Start chatting — the AI has full knowledge of your sales & stock data!

---

## 📊 Features

| Feature | Description |
|---|---|
| **Dashboard** | KPIs: Revenue, Transactions, Avg Order Value, Brands, Stock, Low Stock Alerts |
| **Revenue Charts** | Monthly trend, Category pie chart, Margin analysis |
| **Top Brands** | Ranked bar chart of best performing brands |
| **Sales Analytics** | Daily trend, Units sold, Category performance table |
| **Inventory Manager** | Searchable, filterable table of 11,938 stock items |
| **Smart Alerts** | Out of stock, Low stock, High discount, Slow movers |
| **AI Assistant** | Claude-powered chatbot with real data context |

---

## 🎨 Tech Stack

- **React 18** — Frontend framework
- **Recharts** — Data visualization
- **Papaparse** — CSV parsing
- **Lucide React** — Icons
- **Claude API (Anthropic)** — GenAI assistant
- **CSS Variables** — Dark theme design system

---

## 📁 Data Files

The app uses two CSV files placed in `/public/`:

- `sales_data.csv` — 4,639 sales transactions (Jan–Mar 2024)
  - Fields: Entry No., Entry Date, Brand, Category, Marketing Group, Size, Qty, Amount, MRP

- `stock_data.csv` — 11,938 inventory items
  - Fields: NameToDisplay, Brand, Category, Marketing Group, Stock, SaleRate, MRP, Status

---

## 🛠️ Build for Production

```bash
npm run build
```
Output is in the `/build` folder. Deploy to any static hosting (Netlify, Vercel, GitHub Pages).

---

## 📝 Notes

- All data is loaded client-side from CSV files — no backend required
- API key for Claude is entered in-app and never stored on a server
- The app works fully offline (except the AI Assistant which requires internet)
