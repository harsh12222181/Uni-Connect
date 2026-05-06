import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Users, Briefcase, Network, UserCircle, LogOut, Zap, Bell, Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import './Navbar.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: <Zap size={16} /> },
  { to: '/matches', label: 'Matches', icon: <Network size={16} /> },
  { to: '/referrals', label: 'Referrals', icon: <Briefcase size={16} /> },
  { to: '/connections', label: 'Networking', icon: <Users size={16} /> },
];


export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-logo">
          <Logo size="small" />
        </Link>

        <div className="navbar-nav">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <Link to="/profile/edit" className="nav-avatar-btn" title="Edit Profile">
            {user?.avatar ? (
              <img src={`http://localhost:5000${user.avatar}`} alt={user.name} className="nav-avatar-img" />
            ) : (
              <div className="nav-avatar-placeholder">{initials}</div>
            )}
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Logout">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </nav>
  );
}
