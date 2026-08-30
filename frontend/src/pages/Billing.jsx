import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';

export default function Billing() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [cart, setCart] = useState([]); // { product_id, name, price, stock, qty }
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/customers', { params: { limit: 100 } }).then((res) => setCustomers(res.data.customers));
  }, []);

  useEffect(() => {
    api.get('/products', { params: { search: productSearch, limit: 20 } }).then((res) => setProducts(res.data.products));
  }, [productSearch]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((i) => (i.product_id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      if (product.stock <= 0) return prev;
      return [...prev, { product_id: product.id, name: product.name, price: product.price, stock: product.stock, qty: 1 }];
    });
  };

  const updateQty = (productId, qty) => {
    setCart((prev) =>
      prev.map((i) => (i.product_id === productId ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const taxAmount = (subtotal - Number(discount || 0)) * (Number(taxPercent || 0) / 100);
  const total = subtotal - Number(discount || 0) + taxAmount;

  const handleGenerateBill = async () => {
    setError('');
    if (!customerId) {
      setError('Please select a customer');
      return;
    }
    if (cart.length === 0) {
      setError('Please add at least one product');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/billing', {
        customer_id: Number(customerId),
        items: cart.map((i) => ({ product_id: i.product_id, qty: i.qty })),
        discount: Number(discount || 0),
        tax_percent: Number(taxPercent || 0),
        payment_mode: paymentMode,
      });
      navigate(`/invoice/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate bill');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <h1>Create New Bill</h1>
        <p>Add products, select customer and generate bill</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="billing-grid">
        <div className="card">
          <div className="form-group">
            <label>Select Customer</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">-- Choose a customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.code}) — {c.phone}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Search Product</label>
            <input
              placeholder="Search product by name..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
            />
          </div>

          <div>
            {products.map((p) => (
              <div className="product-pick-row" key={p.id}>
                <div>
                  <strong>{p.name}</strong>
                  <div style={{ fontSize: 12.5, color: '#64748b' }}>
                    ₹{p.price.toLocaleString('en-IN')} · Stock: {p.stock}
                  </div>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= 0}
                >
                  {p.stock <= 0 ? 'Out of stock' : 'Add'}
                </button>
              </div>
            ))}
            {products.length === 0 && (
              <p style={{ color: '#64748b', fontSize: 14, textAlign: 'center' }}>No products found</p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Bill Details</h3>

          {cart.length === 0 ? (
            <div className="empty-state">No items added yet. Search and add products from the left.</div>
          ) : (
            <div>
              <div className="bill-item-row" style={{ fontWeight: 600, color: '#64748b', fontSize: 12.5 }}>
                <div>Product</div>
                <div>Qty</div>
                <div>Price (₹)</div>
                <div>Total (₹)</div>
                <div></div>
              </div>
              {cart.map((item) => (
                <div className="bill-item-row" key={item.product_id}>
                  <div>{item.name}</div>
                  <input
                    type="number"
                    min="1"
                    max={item.stock}
                    value={item.qty}
                    onChange={(e) => updateQty(item.product_id, Number(e.target.value))}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e9f0' }}
                  />
                  <div>{item.price.toLocaleString('en-IN')}</div>
                  <div>{(item.price * item.qty).toLocaleString('en-IN')}</div>
                  <button
                    onClick={() => removeFromCart(item.product_id)}
                    style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Discount (₹)</label>
              <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Tax (%)</label>
              <input type="number" min="0" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Payment Mode</label>
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
              <option>Cash</option>
              <option>UPI</option>
              <option>Card</option>
              <option>Bank Transfer</option>
            </select>
          </div>

          <div className="bill-summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="bill-summary-row">
            <span>Discount</span>
            <span>-₹{Number(discount || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="bill-summary-row">
            <span>Tax ({taxPercent || 0}%)</span>
            <span>₹{taxAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="bill-summary-row total">
            <span>Total Amount</span>
            <span>₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>

          <button
            className="btn btn-primary btn-block btn-lg"
            style={{ marginTop: 14 }}
            onClick={handleGenerateBill}
            disabled={submitting}
          >
            {submitting ? 'Generating...' : 'Generate Bill'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
