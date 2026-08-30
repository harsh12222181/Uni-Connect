import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCall } from '../context/CallContext';
import { useChat } from '../context/ChatContext';
import { Users, Briefcase, Network, UserCircle, LogOut, Zap, Bell, Sun, Moon, Check, X, MessageSquare } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { getAvatarUrl } from '../utils/mediaUrl';
import { toast } from 'react-hot-toast';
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
  const { socket } = useCall();
  const { totalUnread, openChat, activeChatUser, isOpen } = useChat();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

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

  const fetchPending = async () => {
    try {
      const res = await api.get('/connections/pending');
      setNotifications(res.data.pending || []);
    } catch {
      // non-critical
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  // Real-time socket sync for notification bell
  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => {
      fetchPending();
    };

    socket.on('connection-request', handleUpdate);
    socket.on('connection-accepted', handleUpdate);
    socket.on('guest:joined', handleUpdate);

    return () => {
      socket.off('connection-request', handleUpdate);
      socket.off('connection-accepted', handleUpdate);
      socket.off('guest:joined', handleUpdate);
    };
  }, [socket]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAcceptRequest = async (id, e) => {
    e.stopPropagation();
    try {
      await api.put(`/connections/${id}/accept`);
      toast.success('Connection request accepted! 🎉');
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      toast.error('Failed to accept request');
    }
  };

  const handleRejectRequest = async (id, e) => {
    e.stopPropagation();
    try {
      await api.put(`/connections/${id}/reject`);
      toast.success('Request declined');
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      toast.error('Failed to decline request');
    }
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
          {/* Chat Unread Badge Button */}
          {totalUnread > 0 && (
            <button
              className="nav-action-btn chat-action-btn"
              onClick={() => navigate('/connections')}
              title={`${totalUnread} unread message${totalUnread > 1 ? 's' : ''}`}
              id="header-chat-badge"
              aria-label="Chat messages"
            >
              <MessageSquare size={19} strokeWidth={2.2} />
              <span className="notif-badge chat-badge">
                {totalUnread > 9 ? '9+' : totalUnread}
              </span>
            </button>
          )}

          {/* Notifications Bell Dropdown */}
          <div className="nav-notif-container" ref={dropdownRef}>
            <button
              className={`nav-action-btn notif-bell-btn ${notifications.length > 0 ? 'has-notifications' : ''}`}
              onClick={() => setShowDropdown((prev) => !prev)}
              title={notifications.length > 0 ? `${notifications.length} new connection requests` : 'Notifications'}
              id="header-notif-bell"
              aria-label="Notifications"
            >
              <Bell size={19} strokeWidth={2.2} className="bell-icon" />
              {notifications.length > 0 ? (
                <span className="notif-badge notif-pulse-badge">
                  {notifications.length > 9 ? '9+' : notifications.length}
                </span>
              ) : null}
            </button>

            {showDropdown && (
              <div className="notif-dropdown glass-card">
                <div className="notif-dropdown-header">
                  <span>Notifications</span>
                  {notifications.length > 0 && (
                    <span className="notif-count-pill">{notifications.length} new</span>
                  )}
                </div>

                <div className="notif-dropdown-body">
                  {notifications.length === 0 ? (
                    <div className="notif-empty">No pending requests right now</div>
                  ) : (
                    notifications.map((item) => {
                      const sender = item.sender || {};
                      const senderInitials = sender.name
                        ? sender.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
                        : 'U';
                      return (
                        <div key={item._id} className="notif-item">
                          <div className="notif-avatar">
                            {sender.avatar ? (
                              <img src={getAvatarUrl(sender.avatar)} alt={sender.name} />
                            ) : (
                              <div className="avatar-placeholder notif-ph">{senderInitials}</div>
                            )}
                          </div>
                          <div className="notif-info">
                            <div className="notif-sender-name">{sender.name || 'Peer'}</div>
                            <div className="notif-subtext">Sent you a connection request</div>
                          </div>
                          <div className="notif-actions">
                            <button
                              className="notif-btn accept"
                              onClick={(e) => handleAcceptRequest(item._id, e)}
                              title="Accept"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              className="notif-btn reject"
                              onClick={(e) => handleRejectRequest(item._id, e)}
                              title="Decline"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="notif-dropdown-footer">
                  <button
                    className="view-all-btn"
                    onClick={() => {
                      setShowDropdown(false);
                      navigate('/connections');
                    }}
                  >
                    View all in Networking →
                  </button>
                </div>
              </div>
            )}
          </div>

          <Link to="/profile/edit" className="nav-avatar-btn" title="Edit Profile">
            {user?.avatar ? (
              <img src={getAvatarUrl(user.avatar)} alt={user.name} className="nav-avatar-img" />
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
