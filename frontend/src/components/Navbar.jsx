import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Sun, 
  Moon,
  LogOut
} from 'lucide-react';

const Navbar = ({ currentPage, setCurrentPage, theme, toggleTheme, handleLogout, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'departments', label: 'Departments', icon: Building2 },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Users size={28} color="#6366f1" />
        <span>EMS Admin</span>
      </div>

      <nav style={{ flex: 1 }}>
        <ul className="sidebar-menu">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentPage === item.id || currentPage.startsWith(item.id + '-');
            return (
              <li key={item.id}>
                <a
                  className={`sidebar-item ${isActive ? 'active' : ''}`}
                  onClick={() => setCurrentPage(item.id)}
                >
                  <IconComponent size={20} />
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Profile Info & Logout */}
      {user && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          padding: '1rem 0',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(99, 102, 241, 0.2)',
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-full)',
              color: '#a5b4fc',
              fontWeight: 700,
              fontSize: '1rem',
              border: '1px solid rgba(99, 102, 241, 0.3)'
            }}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user.name}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              width: '100%',
              background: 'none',
              border: 'none',
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--radius-md)',
              color: '#f87171',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              textAlign: 'left',
              transition: 'var(--transition)'
            }}
            className="sidebar-item-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      )}

      <div className="theme-toggle-container">
        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
          {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
        </span>
        <button 
          className="btn btn-secondary" 
          onClick={toggleTheme}
          style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} />}
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
