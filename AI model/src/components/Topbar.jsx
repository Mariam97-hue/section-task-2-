import { Menu } from 'lucide-react';
import { getInitials } from '../utils/helpers';

export default function Topbar({ title, user, onMenuClick }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <h2 className="topbar-title">{title}</h2>
      </div>
      {user && (
        <div className="topbar-user">
          <div className="topbar-user-info">
            <p className="topbar-user-name">{user.name}</p>
            <p className="topbar-user-role">{user.role === 'admin' ? 'Administrator' : 'Student'}</p>
          </div>
          <div className="avatar" aria-hidden="true">
            {getInitials(user.name)}
          </div>
        </div>
      )}
    </header>
  );
}
