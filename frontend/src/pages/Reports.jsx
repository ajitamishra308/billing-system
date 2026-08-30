import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import Layout from '../components/Layout';
import api from '../api';

const COLORS = ['#16a34a', '#d97706', '#dc2626', '#2563eb'];

export default function Reports() {
  const [report, setReport] = useState(null);
  const [bills, setBills] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/reports').then((res) => setReport(res.data));
    api.get('/billing', { params: { limit: 8 } }).then((res) => setBills(res.data.bills));
  }, []);

  if (!report) {
    return (
      <Layout>
        <div className="loading-state">Loading reports...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header-row">
        <div>
          <h1>Sales Reports</h1>
          <p>View insights about your business performance</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/billing')}>+ New Bill</button>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Sales by Product</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={report.salesByProduct}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e9f0" />
              <XAxis dataKey="product_name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Payment Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={report.paymentStatus}
                dataKey="count"
                nameKey="status"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {report.paymentStatus.map((entry, idx) => (
                  <Cell key={entry.status} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Recent Invoices</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice No.</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bills.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>No invoices yet</td></tr>
              )}
              {bills.map((b) => (
                <tr key={b.id}>
                  <td>{b.bill_no}</td>
                  <td>{b.customer_name}</td>
                  <td>{new Date(b.created_at).toLocaleDateString('en-IN')}</td>
                  <td>₹{b.total.toLocaleString('en-IN')}</td>
                  <td><span className="badge badge-green">{b.status}</span></td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => navigate(`/invoice/${b.id}`)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
