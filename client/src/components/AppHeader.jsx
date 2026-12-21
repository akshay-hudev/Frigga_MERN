import Brand from './Brand.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/** Top bar for signed-in pages. `children` fills the centre slot (the month switcher). */
export default function AppHeader({ children }) {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Brand />
        {children && <div className="app-header-center">{children}</div>}
        {user && (
          <div className="app-header-user">
            <span className="user-name">{user.name}</span>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
