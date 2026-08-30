import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        await signup(name, username, password);
      } else {
        await login(username, password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setError('');
    setMode((currentMode) => (currentMode === 'login' ? 'signup' : 'login'));
  };

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="logo-row">
          <div className="logo-badge">🧾</div>
          BillMate
        </div>
        <div className="tagline">Smart Billing. Faster Business.</div>
        <div className="illustration">💼</div>
        <div className="sub">
          Manage your products, customers and invoices — all in one place.
        </div>
      </div>

      <div className="login-form-side">
        <div className="login-form-box">
          <h2>{mode === 'login' ? 'Welcome Back 👋' : 'Create Account ✨'}</h2>
          <p className="subtitle">
            {mode === 'login' ? 'Sign in to continue to your account' : 'Create a new account to get started'}
          </p>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-icon-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: 14 }}
                />
              </div>
              <label style={{ fontWeight: 400, marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={showPassword}
                  onChange={() => setShowPassword((s) => !s)}
                />
                Show password
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? (mode === 'login' ? 'Signing in...' : 'Creating account...') : (mode === 'login' ? 'Login' : 'Sign Up')}
            </button>
          </form>

          <div className="hint-box">
            {mode === 'login' ? (
              <>
                Demo credentials — username: <strong>admin</strong>, password: <strong>admin123</strong>
              </>
            ) : (
              <>
                Already have an account? <button type="button" className="btn btn-link" onClick={toggleMode}>Login here</button>
              </>
            )}
          </div>

          {mode === 'login' && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              New user? <button type="button" className="btn btn-link" onClick={toggleMode}>Create account</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
