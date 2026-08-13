import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar__brand">Nearby</div>
      <div className="navbar__links">
        <NavLink to="/spots" className={({ isActive }) => (isActive ? 'active' : '')}>
          Spots
        </NavLink>
        <NavLink to="/matches" className={({ isActive }) => (isActive ? 'active' : '')}>
          Matches
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
          Profile
        </NavLink>
      </div>
      <div className="navbar__user">
        <span>{user.name}</span>
        <button onClick={logout} className="btn btn--ghost">
          Log out
        </button>
      </div>
    </nav>
  );
}
