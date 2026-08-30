import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: '📊', end: true },
  { to: '/products', label: 'Products', icon: '📦' },
  { to: '/customers', label: 'Customers', icon: '👥' },
  { to: '/billing', label: 'Billing', icon: '🧾' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar no-print">
      <div className="sidebar-brand">
        <div className="logo-badge">🧾</div>
        BillMate
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">Smart Billing. Faster Business.</div>
    </aside>
  );
}
