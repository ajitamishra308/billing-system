import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';

export default function InvoiceView() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/billing/${id}`).then((res) => setBill(res.data));
  }, [id]);

  if (!bill) {
    return (
      <Layout>
        <div className="loading-state">Loading invoice...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <button className="btn btn-secondary no-print" style={{ marginBottom: 16 }} onClick={() => navigate('/billing')}>
        ← Back to Billing
      </button>

      <div className="invoice-box">
        <div className="invoice-header">
          <div>
            <h1>🧾 BillMate</h1>
            <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: 13.5 }}>Smart Billing. Faster Business.</p>
          </div>
          <div className="invoice-meta">
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>INVOICE</div>
            <div>Bill No: {bill.bill_no}</div>
            <div>Date: {new Date(bill.created_at).toLocaleDateString('en-IN')}</div>
          </div>
        </div>

        <div className="invoice-parties">
          <div>
            <h4>Bill To</h4>
            <div style={{ fontWeight: 600 }}>{bill.customer_name}</div>
            <div style={{ color: '#64748b', fontSize: 14 }}>{bill.customer_phone}</div>
            {bill.customer_email && <div style={{ color: '#64748b', fontSize: 14 }}>{bill.customer_email}</div>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <h4>Payment Mode</h4>
            <div style={{ fontWeight: 600 }}>{bill.payment_mode}</div>
            <span className="badge badge-green">{bill.status}</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Price (₹)</th>
                <th>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td>{item.product_name}</td>
                  <td>{item.qty}</td>
                  <td>{item.price.toLocaleString('en-IN')}</td>
                  <td>{item.total.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ maxWidth: 280, marginLeft: 'auto', marginTop: 16 }}>
          <div className="bill-summary-row">
            <span>Subtotal</span>
            <span>₹{bill.subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="bill-summary-row">
            <span>Discount</span>
            <span>-₹{bill.discount.toLocaleString('en-IN')}</span>
          </div>
          <div className="bill-summary-row">
            <span>Tax</span>
            <span>₹{bill.tax.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="bill-summary-row total">
            <span>Total Amount</span>
            <span>₹{bill.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: '#64748b', marginTop: 30, fontSize: 14 }}>
          Thank you for your business!
        </p>

        <div className="invoice-actions no-print">
          <button className="btn btn-secondary" onClick={() => window.print()}>🖨️ Print</button>
          <button className="btn btn-primary" onClick={() => window.print()}>⬇️ Download PDF</button>
        </div>
      </div>
    </Layout>
  );
}
