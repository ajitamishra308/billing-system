import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout({ children, searchValue, onSearchChange, searchPlaceholder }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
        />
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}
