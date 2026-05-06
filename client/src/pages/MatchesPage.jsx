import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Users, Zap } from 'lucide-react';
import './MatchesPage.css';

const roleBadge = {
  student: { class: 'badge-blue', label: 'Student' },
  alumni: { class: 'badge-cyan', label: 'Alumni' },
  mentor: { class: 'badge-emerald', label: 'Mentor' },
};

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [connecting, setConnecting] = useState({});

  useEffect(() => {
    const params = filter ? `?role=${filter}` : '';
    api.get(`/users/matches${params}`)
      .then((r) => setMatches(r.data.matches || []))
      .catch(() => toast.error('Failed to load matches'))
      .finally(() => setLoading(false));
  }, [filter]);

  const handleConnect = async (userId) => {
    setConnecting((c) => ({ ...c, [userId]: true }));
    try {
      await api.post('/connections/request', { receiverId: userId });
      toast.success('Connection request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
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
              const initials = user.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
              return (
                <div key={user._id} className={`match-card glass-card ${isMeaningfulMatch ? 'meaningful-match-glow' : ''}`} id={`match-${user._id}`}>
                  {isMeaningfulMatch && (
                    <div className="meaningful-badge">🔥 Meaningful Match</div>
                  )}
                  {/* Match % ring */}
                  <div className="match-percent-badge">
                    <span className="match-pct-num">{matchPercent}%</span>
                    <span className="match-pct-label">match</span>
                  </div>

                  <div className="match-user-info">
                    <Link to={`/profile/${user._id}`} className="match-avatar-link">
                      {user.avatar ? (
                        <img src={`http://localhost:5000${user.avatar}`} alt={user.name} className="match-avatar" />
                      ) : (
                        <div className="avatar-placeholder match-avatar-ph">{initials}</div>
                      )}
                    </Link>
                    <Link to={`/profile/${user._id}`} className="match-name">{user.name}</Link>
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

                  <button
                    className="btn btn-primary btn-sm match-connect-btn"
                    onClick={() => handleConnect(user._id)}
                    disabled={connecting[user._id]}
                    id={`connect-match-${user._id}`}
                  >
                    {connecting[user._id] ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Users size={13} /> Connect</>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
