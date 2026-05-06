import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { UserCheck, Clock, Users, Check, X } from 'lucide-react';
import './ConnectionsPage.css';

export default function ConnectionsPage() {
  const { user: currentUser } = useAuthStore();
  const [connections, setConnections] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('connections');
  const [acting, setActing] = useState({});

  useEffect(() => {
    Promise.all([api.get('/connections'), api.get('/connections/pending')])
      .then(([connRes, pendRes]) => {
        setConnections(connRes.data.connections || []);
        setPending(pendRes.data.pending || []);
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const handleAccept = async (id) => {
    setActing((a) => ({ ...a, [id]: 'accepting' }));
    try {
      await api.put(`/connections/${id}/accept`);
      toast.success('Connection accepted!');
      setPending((p) => p.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to accept');
    } finally {
      setActing((a) => ({ ...a, [id]: null }));
    }
  };

  const handleReject = async (id) => {
    setActing((a) => ({ ...a, [id]: 'rejecting' }));
    try {
      await api.put(`/connections/${id}/reject`);
      toast.success('Request rejected');
      setPending((p) => p.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to reject');
    } finally {
      setActing((a) => ({ ...a, [id]: null }));
    }
  };

  const handleCircleToggle = async (connectionId, currentType) => {
    const newType = currentType === 'close_circle' ? 'circle' : 'close_circle';
    try {
      await api.put(`/connections/${connectionId}/circle`, { circleType: newType });
      toast.success(`Moved to ${newType === 'close_circle' ? 'Close Circle' : 'Circle'}`);
      setConnections(connections.map(c => 
        c._id === connectionId ? { ...c, circle_type: newType } : c
      ));
    } catch {
      toast.error('Failed to update circle');
    }
  };

  const roleBadge = {
    student: { class: 'badge-blue', label: 'Student' },
    alumni: { class: 'badge-cyan', label: 'Alumni' },
    mentor: { class: 'badge-emerald', label: 'Mentor' },
  };

  const UserCard = ({ user, connection, extra }) => {
    const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    return (
      <div className="conn-user-card glass-card" style={connection?.circle_type === 'close_circle' ? { borderColor: 'rgba(56, 189, 248, 0.5)', boxShadow: '0 0 15px rgba(56, 189, 248, 0.15)' } : {}}>
        <Link to={`/profile/${user._id}`} className="conn-avatar-link">
          {user.avatar ? (
            <img src={`http://localhost:5000${user.avatar}`} alt={user.name} className="conn-avatar" />
          ) : (
            <div className="avatar-placeholder conn-avatar-ph">{initials}</div>
          )}
        </Link>
        <div className="conn-user-info">
          <Link to={`/profile/${user._id}`} className="conn-name">{user.name}</Link>
          <div className="conn-meta">
            <span className={`badge ${roleBadge[user.role]?.class || 'badge-blue'}`}>{roleBadge[user.role]?.label}</span>
            {user.branch && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.branch}</span>}
          </div>
          {user.skills?.length > 0 && (
            <div className="conn-skills">
              {user.skills.slice(0, 3).map((s) => <span key={s} className="skill-chip">{s}</span>)}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          {extra}
          {connection && (
            <button 
              className={`btn btn-sm ${connection.circle_type === 'close_circle' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleCircleToggle(connection._id, connection.circle_type)}
              style={{ fontSize: 11, padding: '4px 8px' }}
            >
              {connection.circle_type === 'close_circle' ? '★ Close Circle' : '☆ Circle'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="page-hero">
          <h1>🌐 My Network</h1>
          <p>Connections you've built and requests waiting for your response</p>
        </div>

        {/* Tabs */}
        <div className="conn-tabs">
          <button
            className={`conn-tab ${tab === 'connections' ? 'active' : ''}`}
            onClick={() => setTab('connections')}
            id="tab-connections"
          >
            <UserCheck size={16} />
            Connections <span className="conn-count">{connections.length}</span>
          </button>
          <button
            className={`conn-tab ${tab === 'pending' ? 'active' : ''}`}
            onClick={() => setTab('pending')}
            id="tab-pending"
          >
            <Clock size={16} />
            Pending {pending.length > 0 && <span className="conn-count pending">{pending.length}</span>}
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>
        ) : tab === 'connections' ? (
          connections.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No connections yet</h3>
              <p>Visit the Matches page to connect with students and mentors</p>
              <Link to="/matches" className="btn btn-primary" style={{ marginTop: 16 }} id="go-to-matches">Find Matches</Link>
            </div>
          ) : (
            <div className="conn-grid">
              {connections.map((c) => {
                // Determine who the OTHER person is relative to the logged-in user
                const myId = currentUser?._id;
                const other = c.sender?._id === myId ? c.receiver : c.sender;
                if (!other) return null;
                return <UserCard key={c._id} user={other} connection={c} />;
              })}
            </div>
          )
        ) : (
          pending.length === 0 ? (
            <div className="empty-state">
              <Clock size={48} />
              <h3>No pending requests</h3>
              <p>All caught up! No connection requests waiting.</p>
            </div>
          ) : (
            <div className="conn-grid">
              {pending.map((p) => (
                <UserCard
                  key={p._id}
                  user={p.sender}
                  extra={
                    <div className="pending-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleAccept(p._id)}
                        disabled={acting[p._id]}
                        id={`accept-${p._id}`}
                      >
                        {acting[p._id] === 'accepting' ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Check size={14} /> Accept</>}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleReject(p._id)}
                        disabled={acting[p._id]}
                        id={`reject-${p._id}`}
                      >
                        {acting[p._id] === 'rejecting' ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><X size={14} /> Reject</>}
                      </button>
                    </div>
                  }
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
