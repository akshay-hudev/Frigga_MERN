import { useState } from 'react';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  { href: '#overview', icon: 'grid', label: 'Overview' },
  { href: '#activity', icon: 'chart', label: 'Daily spending' },
  { href: '#expenses', icon: 'list', label: 'Expenses' },
  { href: '#add-expense', icon: 'plus', label: 'Add expense' },
];

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

/** Navigation for the dashboard. The links jump to sections of the single dashboard page. */
export default function Sidebar() {
  const { user, logout } = useAuth();
  const [current, setCurrent] = useState(LINKS[0].href);

  return (
    <aside className="sidebar">
      <Brand />
      <nav className="side-nav" aria-label="Dashboard sections">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className={'side-link' + (current === l.href ? ' active' : '')}
            aria-current={current === l.href ? 'location' : undefined}
            onClick={() => setCurrent(l.href)}
          >
            <Icon name={l.icon} />
            <span>{l.label}</span>
          </a>
        ))}
      </nav>
      {user && (
        <div className="side-user">
          <span className="avatar" aria-hidden="true">
            {initials(user.name)}
          </span>
          <div className="side-user-text">
            <span className="side-user-name">{user.name}</span>
            <span className="side-user-email">{user.email}</span>
          </div>
          <button type="button" className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
            <Icon name="logout" />
          </button>
        </div>
      )}
    </aside>
  );
}
