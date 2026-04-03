import Papa from 'papaparse';

export async function loadSalesData() {
  const res = await fetch('/sales_data.csv');
  const text = await res.text();
  const { data } = Papa.parse(text, { header: true, skipEmptyLines: true });
  return data.map(r => ({
    ...r,
    amount: parseFloat(r['Amount']) || 0,
    qty: parseFloat(r['Qty(Unit1)']) || 0,
    mrp: parseFloat(r['MRP']) || 0,
    date: r['Entry Date'],
    brand: r['Brand'],
    category: r['Category'],
    group: r['Marketing Group'],
    mfg: r['Manufacturing Co.'],
    entryNo: r['Entry No.'],
  }));
}

export async function loadStockData() {
  const res = await fetch('/stock_data.csv');
  const text = await res.text();
  const { data } = Papa.parse(text, { header: true, skipEmptyLines: true });
  return data.map(r => ({
    ...r,
    stock: parseFloat(r['Stock(Unit1)']) || 0,
    saleRate: parseFloat(r['SaleRate']) || 0,
    mrp: parseFloat(r['MRP']) || 0,
    stockValue: parseFloat(r['Sale Rate Value']) || 0,
    brand: r['Brand'],
    category: r['Category'],
    group: r['Marketing Group'],
    name: r['NameToDisplay'],
    size: r['Size'],
    status: r['Status'],
  }));
}

export function aggregateByGroup(data, valueKey = 'amount') {
  const map = {};
  data.forEach(r => {
    const g = r.group || 'Unknown';
    map[g] = (map[g] || 0) + (r[valueKey] || 0);
  });
  return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
}

export function aggregateByBrand(data, top = 10) {
  const map = {};
  data.forEach(r => {
    const b = r.brand || 'Unknown';
    map[b] = (map[b] || 0) + (r.amount || 0);
  });
  return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value).slice(0, top);
}

export function aggregateByMonth(data) {
  const map = {};
  data.forEach(r => {
    if (!r.date) return;
    const parts = r.date.split('/');
    const month = parts[1] + '/' + parts[2];
    map[month] = (map[month] || 0) + r.amount;
  });
  return Object.entries(map)
    .sort((a, b) => {
      const [am, ay] = a[0].split('/');
      const [bm, by] = b[0].split('/');
      return new Date(ay, am - 1) - new Date(by, bm - 1);
    })
    .map(([name, value]) => {
      const [m, y] = name.split('/');
      const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return { name: monthNames[parseInt(m)] + ' ' + y, value: Math.round(value) };
    });
}

export function getLowStockItems(stockData, threshold = 2) {
  return stockData.filter(r => r.stock <= threshold && r.stock > 0)
    .sort((a, b) => a.stock - b.stock).slice(0, 50);
}

export function getKPIs(salesData, stockData) {
  const totalRevenue = salesData.reduce((s, r) => s + r.amount, 0);
  const totalQty = salesData.reduce((s, r) => s + r.qty, 0);
  const totalItems = salesData.length;
  const avgOrderValue = totalItems > 0 ? totalRevenue / totalItems : 0;
  const uniqueBrands = new Set(salesData.map(r => r.brand)).size;
  const lowStock = stockData.filter(r => r.stock <= 2 && r.stock > 0).length;
  const totalStockUnits = stockData.reduce((s, r) => s + r.stock, 0);
  return { totalRevenue, totalQty, totalItems, avgOrderValue, uniqueBrands, lowStock, totalStockUnits };
}
