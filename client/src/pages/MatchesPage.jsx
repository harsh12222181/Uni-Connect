import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useCall } from '../context/CallContext';
import { useChat } from '../context/ChatContext';
import { getAvatarUrl } from '../utils/mediaUrl';
import { Users, Zap, CheckCircle, Phone, Video, MessageSquare } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import './MatchesPage.css';

const roleBadge = {
  student: { class: 'badge-blue', label: 'Student' },
  alumni: { class: 'badge-cyan', label: 'Alumni' },
  mentor: { class: 'badge-emerald', label: 'Mentor' },
};

export default function MatchesPage() {
  const { startCall, socket } = useCall();
  const { openChat } = useChat();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [connecting, setConnecting] = useState({});
  // Track user IDs to which we've already sent requests
  const [sentRequests, setSentRequests] = useState(new Set());
  // Track already-accepted connections so Connect btn is hidden
  const [connectedIds, setConnectedIds] = useState(new Set());

  const fetchMatches = () => {
    const params = filter ? `?role=${filter}` : '';
    api.get(`/users/matches${params}`)
      .then((r) => setMatches(r.data.matches || []))
      .catch(() => toast.error('Failed to load matches'))
      .finally(() => setLoading(false));
  };

  // Load matches on mount and when filter changes
  useEffect(() => {
    fetchMatches();
  }, [filter]);

  // Real-time: auto-refresh match list when another guest logs in or registers
  useEffect(() => {
    if (!socket) return;
    const handleGuestJoined = ({ guest }) => {
      fetchMatches();
      if (guest?.name) {
        toast(`✨ New peer joined: ${guest.name}!`, { icon: '👋' });
      }
    };
    const handleConnUpdate = () => {
      fetchMatches();
      api.get('/connections/sent').then((r) => {
        const ids = new Set((r.data.sent || []).map((s) => s.connected_user_id));
        setSentRequests(ids);
      }).catch(() => {});
      api.get('/connections').then((r) => {
        const conns = r.data.connections || [];
        const ids = new Set(conns.flatMap((c) => [c.user_id, c.connected_user_id]));
        setConnectedIds(ids);
      }).catch(() => {});
    };

    socket.on('guest:joined', handleGuestJoined);
    socket.on('connection-request', handleConnUpdate);
    socket.on('connection-accepted', handleConnUpdate);
    socket.on('user:online', handleGuestJoined);
    socket.on('user:offline', handleGuestJoined);

    return () => {
      socket.off('guest:joined', handleGuestJoined);
      socket.off('connection-request', handleConnUpdate);
      socket.off('connection-accepted', handleConnUpdate);
      socket.off('user:online', handleGuestJoined);
      socket.off('user:offline', handleGuestJoined);
    };
  }, [socket, filter]);

  // Fetch already-pending requests so buttons show correct state
  useEffect(() => {
    api.get('/connections/sent')
      .then((r) => {
        const ids = new Set((r.data.sent || []).map((s) => s.connected_user_id));
        setSentRequests(ids);
      })
      .catch(() => {}); // Non-critical
  }, []);

  // Also fetch accepted connections so already-connected users hide Connect btn
  useEffect(() => {
    api.get('/connections')
      .then((r) => {
        const conns = r.data.connections || [];
        const ids = new Set(
          conns.flatMap((c) => [c.user_id, c.connected_user_id])
        );
        setConnectedIds(ids);
      })
      .catch(() => {});
  }, []);

  const handleConnect = async (userId) => {
    setConnecting((c) => ({ ...c, [userId]: true }));
    try {
      await api.post('/connections/request', { receiverId: userId });
      toast.success('Connection request sent! 🚀');
      setSentRequests((prev) => new Set([...prev, userId]));
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed';
      // If already pending/connected, still update UI state
      if (err.response?.status === 409) {
        setSentRequests((prev) => new Set([...prev, userId]));
      }
      toast.error(msg);
    } finally {
      setConnecting((c) => ({ ...c, [userId]: false }));
    }
  };

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="page-hero">
          <h1>🤝 AI-Powered Matches</h1>
          <p>Students and mentors ranked by how closely their skills match yours</p>
        </div>

        {/* Filters */}
        <div className="matches-filters">
          {[
            { value: '', label: 'All' },
            { value: 'student', label: '🎓 Students' },
            { value: 'alumni', label: '🏆 Alumni' },
            { value: 'mentor', label: '🌟 Mentors' },
          ].map((f) => (
            <button
              key={f.value}
              className={`filter-pill ${filter === f.value ? 'active' : ''}`}
              onClick={() => { setFilter(f.value); setLoading(true); }}
              id={`filter-${f.value || 'all'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="centered-spinner"><div className="spinner" /></div>
        ) : matches.length === 0 ? (
          <div className="empty-state">
            <Zap size={48} />
            <h3>No matches yet</h3>
            <p>Upload your CV on the profile page to get AI-powered skill matches</p>
            <Link to="/profile/edit" className="btn btn-primary" style={{ marginTop: 16 }}>Upload CV Now</Link>
          </div>
        ) : (
          <div className="matches-grid">
            {matches.map(({ user, matchPercent, isMeaningfulMatch, commonSkills }) => {
              const userId = user._id || user.id;
              const initials = user.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
              const alreadySent = sentRequests.has(userId) || sentRequests.has(user._id) || sentRequests.has(user.id);
              const alreadyConnected = connectedIds.has(userId) || connectedIds.has(user._id) || connectedIds.has(user.id);
              return (
                <TiltCard key={userId} className={`match-card glass-card ${isMeaningfulMatch ? 'meaningful-match-glow' : ''}`} id={`match-${userId}`}>
                  {isMeaningfulMatch && (
                    <div className="meaningful-badge">🔥 Meaningful Match</div>
                  )}
                  {/* Match % ring */}
                  <div className="match-percent-badge">
                    <span className="match-pct-num">{matchPercent}%</span>
                    <span className="match-pct-label">match</span>
                  </div>

                  <div className="match-user-info">
                    <Link to={`/profile/${userId}`} className="match-avatar-link">
                      {user.avatar ? (
                        <img src={getAvatarUrl(user.avatar)} alt={user.name} className="match-avatar" />
                      ) : (
                        <div className="avatar-placeholder match-avatar-ph">{initials}</div>
                      )}
                    </Link>
                    <Link to={`/profile/${userId}`} className="match-name">{user.name}</Link>
                    <div className="match-meta">
                      <span className={`badge ${roleBadge[user.role]?.class || 'badge-blue'}`}>{roleBadge[user.role]?.label}</span>
                      {user.branch && <span className="match-branch">{user.branch}</span>}
                    </div>
                  </div>

                  {/* Common skills */}
                  {commonSkills.length > 0 && (
                    <div className="match-skills">
                      <p className="match-skills-label">Shared skills</p>
                      <div className="skills-chips">
                        {commonSkills.slice(0, 4).map((s) => (
                          <span key={s} className="skill-chip">{s}</span>
                        ))}
                        {commonSkills.length > 4 && <span className="skill-chip">+{commonSkills.length - 4}</span>}
                      </div>
                    </div>
                  )}

                  {/* Actions (Chat, Call, Video, Connect) */}
                  <div style={{ display: 'flex', gap: 6, width: '100%', marginTop: 'auto' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openChat(user)}
                      style={{ flex: 1, background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.25)', fontSize: 11 }}
                      title="Direct Chat"
                    >
                      <MessageSquare size={12} /> Chat
                    </button>

                    {alreadyConnected ? (
                      <>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => startCall(user, 'audio')}
                          style={{ flex: 1, background: 'rgba(16, 185, 129, 0.12)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.25)', fontSize: 11 }}
                          title="Voice Call"
                        >
                          <Phone size={12} /> Call
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => startCall(user, 'video')}
                          style={{ flex: 1, background: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.25)', fontSize: 11 }}
                          title="Video Call"
                        >
                          <Video size={12} /> Video
                        </button>
                      </>
                    ) : alreadySent ? (
                      <button className="btn btn-secondary btn-sm match-connect-btn" disabled style={{ flex: 1.2, opacity: 0.7, fontSize: 11 }}>
                        <CheckCircle size={12} /> Requested
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm match-connect-btn"
                        onClick={() => handleConnect(userId)}
                        disabled={connecting[userId]}
                        id={`connect-match-${userId}`}
                        style={{ flex: 1.2, fontSize: 11 }}
                      >
                        {connecting[userId] ? (
                          <span className="spinner" style={{ width: 12, height: 12 }} />
                        ) : (
                          <><Users size={12} /> Connect</>
                        )}
                      </button>
                    )}
                  </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
