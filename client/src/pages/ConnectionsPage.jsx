import { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useCall } from '../context/CallContext';
import { useChat } from '../context/ChatContext';
import { getAvatarUrl } from '../utils/mediaUrl';
import { UserCheck, Clock, Users, Check, X, UserPlus, Zap, Star, Phone, Video, MessageSquare, Radio } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import './ConnectionsPage.css';

const roleBadge = {
  student: { class: 'badge-blue', label: 'Student' },
  alumni: { class: 'badge-cyan', label: 'Alumni' },
  mentor: { class: 'badge-emerald', label: 'Mentor' },
};

export default function ConnectionsPage() {
  const { user: currentUser } = useAuthStore();
  const { startCall, socket } = useCall();
  const { openChat } = useChat();
  const [connections, setConnections] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('connections');
  const [acting, setActing] = useState({});
  const [connecting, setConnecting] = useState({});

  const fetchAll = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const [connRes, pendRes, sentRes] = await Promise.all([
        api.get('/connections'),
        api.get('/connections/pending'),
        api.get('/connections/sent'),
      ]);
      setConnections(connRes.data.connections || []);
      setReceived(pendRes.data.pending || []);
      setSent(sentRes.data.sent || []);
    } catch {
      toast.error('Failed to load connections');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await api.get('/users/matches?limit=12');
      setSuggestions(res.data.matches || []);
    } catch {
      // suggestions are non-critical
    }
  }, []);

  const fetchOnlineUsers = useCallback(async () => {
    try {
      const res = await api.get('/users/online');
      const users = res.data.users || [];
      const myId = currentUser?._id || currentUser?.id;
      setOnlineUsers(users.filter((u) => (u._id || u.id) !== myId));
    } catch {
      // online is non-critical
    }
  }, [currentUser]);

  // Initial load
  useEffect(() => {
    fetchAll(true);
    fetchSuggestions();
    fetchOnlineUsers();
  }, [fetchAll, fetchSuggestions, fetchOnlineUsers]);

  // Auto-refresh online users whenever Online tab is active
  useEffect(() => {
    if (tab === 'online') {
      fetchOnlineUsers();
      if (socket) {
        socket.emit('users:get-online');
      }
      const interval = setInterval(fetchOnlineUsers, 3500);
      return () => clearInterval(interval);
    }
  }, [tab, socket, fetchOnlineUsers]);

  // Real-time updates for network, suggestions & online presence
  useEffect(() => {
    if (!socket) return;

    const handleNetworkUpdate = () => {
      fetchAll(false);
      fetchSuggestions();
    };

    const handleOnlineUpdate = (payload) => {
      if (payload?.users && Array.isArray(payload.users)) {
        const myId = currentUser?._id || currentUser?.id;
        const filtered = payload.users.filter((u) => (u._id || u.id) !== myId);
        setOnlineUsers(filtered);
      } else {
        fetchOnlineUsers();
      }
    };

    socket.on('guest:joined', () => {
      fetchSuggestions();
      fetchOnlineUsers();
    });
    socket.on('connection-request', handleNetworkUpdate);
    socket.on('connection-accepted', handleNetworkUpdate);
    socket.on('user:online', handleOnlineUpdate);
    socket.on('user:offline', handleOnlineUpdate);
    socket.on('users:online-list', handleOnlineUpdate);

    return () => {
      socket.off('guest:joined');
      socket.off('connection-request', handleNetworkUpdate);
      socket.off('connection-accepted', handleNetworkUpdate);
      socket.off('user:online', handleOnlineUpdate);
      socket.off('user:offline', handleOnlineUpdate);
      socket.off('users:online-list', handleOnlineUpdate);
    };
  }, [socket, currentUser, fetchAll, fetchSuggestions, fetchOnlineUsers]);

  // ── Accept ────────────────────────────────────────────────────────────────────
  const handleAccept = async (id) => {
    setActing((a) => ({ ...a, [id]: 'accepting' }));
    try {
      await api.put(`/connections/${id}/accept`);
      toast.success('Connection accepted! 🎉');
      const accepted = received.find((c) => c._id === id);
      setReceived((p) => p.filter((c) => c._id !== id));
      if (accepted) {
        setConnections((prev) => [
          {
            ...accepted,
            status: 'accepted',
            sender: accepted.sender,
            receiver: { ...currentUser, _id: currentUser?._id || currentUser?.id },
          },
          ...prev,
        ]);
      }
    } catch {
      toast.error('Failed to accept');
    } finally {
      setActing((a) => ({ ...a, [id]: null }));
    }
  };

  // ── Reject ────────────────────────────────────────────────────────────────────
  const handleReject = async (id) => {
    setActing((a) => ({ ...a, [id]: 'rejecting' }));
    try {
      await api.put(`/connections/${id}/reject`);
      toast.success('Request declined');
      setReceived((p) => p.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to reject');
    } finally {
      setActing((a) => ({ ...a, [id]: null }));
    }
  };

  // ── Cancel sent request ───────────────────────────────────────────────────────
  const handleCancel = async (id) => {
    setActing((a) => ({ ...a, [id]: 'cancelling' }));
    try {
      await api.delete(`/connections/${id}/cancel`);
      toast.success('Request cancelled');
      setSent((p) => p.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to cancel');
    } finally {
      setActing((a) => ({ ...a, [id]: null }));
    }
  };

  // ── Toggle Close Circle ───────────────────────────────────────────────────────
  const handleCircleToggle = async (connectionId, currentCircle) => {
    const nextCircle = currentCircle === 'close_circle' ? 'circle' : 'close_circle';
    try {
      await api.put(`/connections/${connectionId}/circle`, { circleType: nextCircle });
      toast.success(nextCircle === 'close_circle' ? 'Added to Close Circle ⭐' : 'Moved to Circle');
      setConnections((prev) =>
        prev.map((c) => (c._id === connectionId ? { ...c, circle_type: nextCircle } : c))
      );
    } catch {
      toast.error('Failed to update circle');
    }
  };

  // ── Send connection request from Suggestions or Online ─────────────────────────
  const handleConnect = async (userId) => {
    setConnecting((c) => ({ ...c, [userId]: true }));
    try {
      await api.post('/connections/request', { receiverId: userId });
      toast.success('Connection request sent! 🚀');
      const match = suggestions.find((m) => (m.user._id || m.user.id) === userId);
      if (match) {
        setSuggestions((s) => s.filter((m) => (m.user._id || m.user.id) !== userId));
      }
      const sentRes = await api.get('/connections/sent');
      setSent(sentRes.data.sent || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setConnecting((c) => ({ ...c, [userId]: false }));
    }
  };

  // ── Shared user card ──────────────────────────────────────────────────────────
  const UserCard = ({ user, connection, extra, isLiveOnline }) => {
    const userId = user?._id || user?.id;
    const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    const isClose = connection?.circle_type === 'close_circle';
    return (
      <TiltCard
        className="conn-user-card glass-card"
        style={isClose ? { borderColor: 'rgba(56, 189, 248, 0.5)', boxShadow: '0 0 15px rgba(56, 189, 248, 0.15)' } : {}}
      >
        <div style={{ position: 'relative' }}>
          <Link to={`/profile/${userId}`} className="conn-avatar-link">
            {user?.avatar ? (
              <img src={getAvatarUrl(user.avatar)} alt={user?.name} className="conn-avatar" />
            ) : (
              <div className="avatar-placeholder conn-avatar-ph">{initials}</div>
            )}
          </Link>
          {isLiveOnline && (
            <span
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 12,
                height: 12,
                background: '#10b981',
                border: '2px solid #0f172a',
                borderRadius: '50%',
                boxShadow: '0 0 8px #10b981',
              }}
              title="Online now"
            />
          )}
        </div>
        <div className="conn-user-info">
          <Link to={`/profile/${userId}`} className="conn-name">{user?.name}</Link>
          <div className="conn-meta">
            <span className={`badge ${roleBadge[user?.role]?.class || 'badge-blue'}`}>{roleBadge[user?.role]?.label}</span>
            {user?.branch && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.branch}</span>}
          </div>
          {user?.skills?.length > 0 && (
            <div className="conn-skills">
              {user.skills.slice(0, 3).map((s) => <span key={s} className="skill-chip">{s}</span>)}
            </div>
          )}
        </div>
        <div className="conn-card-actions">
          {extra}
          <div className="conn-action-btn-group">
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => openChat(user)}
              style={{ fontSize: 11, padding: '5px 8px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.25)' }}
              title="Direct Chat"
            >
              <MessageSquare size={13} />
            </button>
            {connection && (
              <>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => startCall(user, 'audio')}
                  style={{ fontSize: 11, padding: '5px 8px', background: 'rgba(16, 185, 129, 0.12)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.25)' }}
                  title="Voice Call"
                >
                  <Phone size={13} />
                </button>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => startCall(user, 'video')}
                  style={{ fontSize: 11, padding: '5px 8px', background: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.25)' }}
                  title="Video Call"
                >
                  <Video size={13} />
                </button>
                <button
                  className={`btn btn-sm ${isClose ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleCircleToggle(connection._id || connection.id, connection.circle_type)}
                  style={{ fontSize: 11, padding: '5px 10px' }}
                  title={isClose ? 'Remove from Close Circle' : 'Add to Close Circle'}
                >
                  <Star size={12} style={{ marginRight: 3 }} />
                  {isClose ? 'Close' : 'Circle'}
                </button>
              </>
            )}
          </div>
        </div>
      </TiltCard>
    );
  };

  // ── Pending counts ────────────────────────────────────────────────────────────
  const pendingCount = received.length + sent.length;

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="page-hero">
          <h1>🌐 My Network</h1>
          <p>Build, manage, and grow your professional circle</p>
        </div>

        {/* ── Tabs ── */}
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
            Requests{' '}
            {pendingCount > 0 && <span className="conn-count pending">{pendingCount}</span>}
          </button>
          <button
            className={`conn-tab ${tab === 'suggestions' ? 'active' : ''}`}
            onClick={() => setTab('suggestions')}
            id="tab-suggestions"
          >
            <Zap size={16} />
            Suggestions
          </button>
          <button
            className={`conn-tab ${tab === 'online' ? 'active' : ''}`}
            onClick={() => setTab('online')}
            id="tab-online"
          >
            <Radio size={16} className="online-live-icon" />
            Currently Online{' '}
            <span className="conn-count online-badge">{onlineUsers.length}</span>
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner" />
          </div>
        ) : tab === 'connections' ? (
          // ── My Connections ──────────────────────────────────────────────────
          connections.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No connections yet</h3>
              <p>Check Suggestions to find people and grow your network</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setTab('suggestions')} id="go-to-suggestions">
                <Zap size={15} /> Find People
              </button>
            </div>
          ) : (
            <div className="conn-grid">
              {connections.map((c) => {
                const myId = currentUser?._id || currentUser?.id;
                const other = c.sender?._id === myId ? c.receiver : c.sender;
                if (!other) return null;
                return <UserCard key={c._id} user={other} connection={c} />;
              })}
            </div>
          )
        ) : tab === 'pending' ? (
          // ── Requests (Received + Sent) ──────────────────────────────────────
          <div className="conn-inbox">
            {/* ── Received ── */}
            <div className="conn-section">
              <h3 className="conn-section-title">
                <UserPlus size={16} /> Received
                {received.length > 0 && <span className="conn-count pending" style={{ marginLeft: 8 }}>{received.length}</span>}
              </h3>
              {received.length === 0 ? (
                <p className="conn-empty-sub">No incoming requests right now</p>
              ) : (
                <div className="conn-grid">
                  {received.map((p) => (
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
                            {acting[p._id] === 'accepting' ? (
                              <span className="spinner" style={{ width: 14, height: 14 }} />
                            ) : (
                              <><Check size={14} /> Accept</>
                            )}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleReject(p._id)}
                            disabled={acting[p._id]}
                            id={`reject-${p._id}`}
                          >
                            {acting[p._id] === 'rejecting' ? (
                              <span className="spinner" style={{ width: 14, height: 14 }} />
                            ) : (
                              <><X size={14} /> Decline</>
                            )}
                          </button>
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* ── Sent ── */}
            <div className="conn-section" style={{ marginTop: 32 }}>
              <h3 className="conn-section-title">
                <Clock size={16} /> Sent
                {sent.length > 0 && <span className="conn-count" style={{ marginLeft: 8 }}>{sent.length}</span>}
              </h3>
              {sent.length === 0 ? (
                <p className="conn-empty-sub">No pending requests you've sent</p>
              ) : (
                <div className="conn-grid">
                  {sent.map((s) => (
                    <UserCard
                      key={s._id}
                      user={s.receiver}
                      extra={
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCancel(s._id)}
                          disabled={acting[s._id]}
                          id={`cancel-${s._id}`}
                          style={{ fontSize: 12 }}
                        >
                          {acting[s._id] === 'cancelling' ? (
                            <span className="spinner" style={{ width: 14, height: 14 }} />
                          ) : (
                            <><X size={13} /> Cancel</>
                          )}
                        </button>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : tab === 'online' ? (
          // ── Currently Online ────────────────────────────────────────────────
          onlineUsers.length === 0 ? (
            <div className="empty-state">
              <Radio size={48} className="online-live-icon" style={{ color: '#10b981' }} />
              <h3>No other peers online right now</h3>
              <p>When other students, alumni, or guest users open Uni Connect, they will show up here instantly</p>
            </div>
          ) : (
            <div className="conn-grid">
              {onlineUsers.map((user) => {
                const userId = user._id || user.id;
                // Check both raw DB field names and formatted sender/receiver fields
                // (guest connections come back with different shapes)
                const isConnected = connections.some(
                  (c) =>
                    c.user_id === userId ||
                    c.connected_user_id === userId ||
                    c.sender?._id === userId ||
                    c.sender?.id === userId ||
                    c.receiver?._id === userId ||
                    c.receiver?.id === userId
                );
                const isRequested = sent.some(
                  (s) =>
                    s.connected_user_id === userId ||
                    s.receiver?._id === userId ||
                    s.receiver?.id === userId
                );
                const connObj = connections.find(
                  (c) =>
                    c.user_id === userId ||
                    c.connected_user_id === userId ||
                    c.sender?._id === userId ||
                    c.sender?.id === userId ||
                    c.receiver?._id === userId ||
                    c.receiver?.id === userId
                );

                return (
                  <UserCard
                    key={userId}
                    user={user}
                    connection={connObj}
                    isLiveOnline={true}
                    extra={
                      !isConnected && (
                        isRequested ? (
                          <button className="btn btn-secondary btn-sm" disabled style={{ fontSize: 11, opacity: 0.7 }}>
                            <Check size={12} /> Requested
                          </button>
                        ) : (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleConnect(userId)}
                            disabled={connecting[userId]}
                            style={{ fontSize: 11 }}
                          >
                            {connecting[userId] ? (
                              <span className="spinner" style={{ width: 12, height: 12 }} />
                            ) : (
                              <><UserPlus size={12} /> Connect</>
                            )}
                          </button>
                        )
                      )
                    }
                  />
                );
              })}
            </div>
          )
        ) : (
          // ── Suggestions ─────────────────────────────────────────────────────
          suggestions.length === 0 ? (
            <div className="empty-state">
              <Zap size={48} />
              <h3>No suggestions yet</h3>
              <p>Update your skills & CV to get AI-powered suggestions</p>
              <Link to="/profile/edit" className="btn btn-primary" style={{ marginTop: 16 }} id="edit-profile-for-suggestions">
                Update Profile
              </Link>
            </div>
          ) : (
            <div className="conn-grid">
              {suggestions.map(({ user, matchPercent, commonSkills }) => {
                const userId = user._id || user.id;
                const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
                return (
                  <TiltCard key={userId} className="conn-user-card glass-card suggestion-card" id={`suggest-${userId}`}>
                    <div className="suggest-match-badge">{matchPercent}%</div>
                    <Link to={`/profile/${userId}`} className="conn-avatar-link">
                      {user.avatar ? (
                        <img src={getAvatarUrl(user.avatar)} alt={user.name} className="conn-avatar" />
                      ) : (
                        <div className="avatar-placeholder conn-avatar-ph">{initials}</div>
                      )}
                    </Link>
                    <div className="conn-user-info">
                      <Link to={`/profile/${userId}`} className="conn-name">{user.name}</Link>
                      <div className="conn-meta">
                        <span className={`badge ${roleBadge[user.role]?.class || 'badge-blue'}`}>{roleBadge[user.role]?.label}</span>
                        {user.branch && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.branch}</span>}
                      </div>
                      {commonSkills?.length > 0 && (
                        <div className="conn-skills">
                          {commonSkills.slice(0, 3).map((s) => <span key={s} className="skill-chip">{s}</span>)}
                          {commonSkills.length > 3 && <span className="skill-chip">+{commonSkills.length - 3}</span>}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => openChat(user)}
                        style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.25)', fontSize: 12, padding: '6px 10px' }}
                        title="Direct Chat"
                      >
                        <MessageSquare size={13} /> Chat
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleConnect(userId)}
                        disabled={connecting[userId]}
                        id={`suggest-connect-${userId}`}
                        style={{ alignSelf: 'flex-start', flexShrink: 0 }}
                      >
                        {connecting[userId] ? (
                          <span className="spinner" style={{ width: 14, height: 14 }} />
                        ) : (
                          <><UserPlus size={14} /> Connect</>
                        )}
                      </button>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
