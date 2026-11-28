import { NavLink } from 'react-router-dom';
import { GraduationCap, LogOut, X } from 'lucide-react';

/**
 * Left navigation. On desktop it is always visible; on tablet/mobile it slides
 * in when `isOpen` is true and closes when the overlay is clicked.
 */
export default function Sidebar({ navItems, isOpen, onClose, onLogout, roleLabel }) {
  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'is-visible' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="brand-name">EduManage</p>
              <p className="brand-role">{roleLabel}</p>
            </div>
          </div>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Menu</p>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-link nav-logout" onClick={onLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
