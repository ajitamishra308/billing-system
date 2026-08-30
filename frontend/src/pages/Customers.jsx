import { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import api from '../api';

const LIMIT = 5;

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [error, setError] = useState('');

  const fetchCustomers = useCallback(() => {
    setLoading(true);
    api
      .get('/customers', { params: { search, page, limit: LIMIT } })
      .then((res) => {
        setCustomers(res.data.customers);
        setTotal(res.data.total);
      })
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const openAddModal = () => {
    setEditing(null);
    setForm({ name: '', phone: '', email: '' });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (customer) => {
    setEditing(customer);
    setForm({ name: customer.name, phone: customer.phone, email: customer.email || '' });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/customers/${editing.id}`, form);
      } else {
        await api.post('/customers', form);
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  const handleDelete = async (customer) => {
    if (!confirm(`Delete "${customer.name}"? This cannot be undone.`)) return;
    await api.delete(`/customers/${customer.id}`);
    fetchCustomers();
  };

  return (
    <Layout searchValue={search} onSearchChange={(v) => { setSearch(v); setPage(1); }} searchPlaceholder="Search customers...">
      <div className="page-header-row">
        <div>
          <h1>Customer Management</h1>
          <p>Manage your customer details</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Add Customer</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Total Spent</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>Loading...</td></tr>
              )}
              {!loading && customers.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>No customers found</td></tr>
              )}
              {!loading && customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.code}</td>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>{c.email || '—'}</td>
                  <td>₹{Number(c.total_spent).toLocaleString('en-IN')}</td>
                  <td>
                    <button className="btn-icon edit" onClick={() => openEditModal(c)} style={{ marginRight: 6 }}>✏️</button>
                    <button className="btn-icon delete" onClick={() => handleDelete(c)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>Showing {customers.length === 0 ? 0 : (page - 1) * LIMIT + 1} to {Math.min(page * LIMIT, total)} of {total}</span>
          <div className="pagination-controls">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((n) => (
              <button key={n} className={n === page ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Customer' : 'Add Customer'} onClose={() => setModalOpen(false)}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email (optional)</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-block">{editing ? 'Save Changes' : 'Add Customer'}</button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
