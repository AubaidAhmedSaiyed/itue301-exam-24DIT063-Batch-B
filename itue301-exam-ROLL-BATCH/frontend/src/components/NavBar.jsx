import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="nav">
      <span className="nav-brand">
        <span className="nav-logo">+</span>
        MediSlot
      </span>
      {!token && (
        <Link to="/" className={pathname === '/' ? 'active' : ''}>
          Login
        </Link>
      )}
      {token && role === 'patient' && (
        <>
          <Link to="/book" className={pathname === '/book' ? 'active' : ''}>
            Book Appointment
          </Link>
          <Link to="/my-appointments" className={pathname === '/my-appointments' ? 'active' : ''}>
            My Appointments
          </Link>
        </>
      )}
      {token && role === 'doctor' && (
        <Link to="/doctor" className={pathname === '/doctor' ? 'active' : ''}>
          Doctor Panel
        </Link>
      )}
      {token && (
        <span className="nav-right">
          <span className="user-badge">
            {user?.name} ({role})
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </span>
      )}
    </nav>
  );
}
