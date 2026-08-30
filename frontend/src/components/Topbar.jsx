import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ searchValue, onSearchChange, searchPlaceholder }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'A';

  return (
    <header className="topbar no-print">
      {onSearchChange ? (
        <div className="topbar-search">
          <span>🔍</span>
          <input
            placeholder={searchPlaceholder || 'Search...'}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      ) : (
        <div />
      )}
      <div className="topbar-user">
        <div className="avatar">{initial}</div>
        <span>{user?.name || 'Admin'}</span>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}
