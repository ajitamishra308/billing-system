import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Layout from '../components/Layout';
import api from '../api';

function formatCurrency(n) {
  return `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function formatDay(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => {
      setStats(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="loading-state">Loading dashboard...</div>
      </Layout>
    );
  }

  const chartData = (stats.salesByDay || []).map((d) => ({
    day: formatDay(d.day),
    total: d.total,
  }));

  return (
    <Layout>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your business</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>💰</div>
          <div className="stat-label">Total Sales</div>
          <div className="stat-value">{formatCurrency(stats.totalSales)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>🧾</div>
          <div className="stat-label">Total Bills</div>
          <div className="stat-value">{stats.totalBills}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>📦</div>
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>👥</div>
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{stats.totalCustomers}</div>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recent Sales</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bill No.</th>
                  <th>Customer</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentSales.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No sales yet</td></tr>
                )}
                {stats.recentSales.map((s) => (
                  <tr key={s.bill_no}>
                    <td>{new Date(s.created_at).toLocaleDateString('en-IN')}</td>
                    <td>{s.bill_no}</td>
                    <td>{s.customer_name}</td>
                    <td>{formatCurrency(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Sales Overview (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e9f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {stats.lowStock && stats.lowStock.length > 0 && (
        <div className="card" style={{ marginTop: 18, borderColor: '#fde68a', background: '#fffbeb' }}>
          <h3 style={{ marginTop: 0, color: '#b45309' }}>⚠️ Low Stock Alert</h3>
          <p style={{ color: '#92400e', fontSize: 14 }}>
            {stats.lowStock.map((p) => `${p.name} (${p.stock} left)`).join(', ')}
          </p>
        </div>
      )}
    </Layout>
  );
}
