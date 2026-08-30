import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../utils/api';
import { getAvatarUrl } from '../utils/mediaUrl';
import { Users, Briefcase, Network, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ connections: 0, referrals: 0, matches: 0 });
  const [recentReferrals, setRecentReferrals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [connRes, refRes, matchRes] = await Promise.all([
          api.get('/connections'),
          api.get('/referrals?limit=3'),
          api.get('/users/matches?limit=3'),
        ]);
        setStats({
          connections: connRes.data.total ?? connRes.data.connections?.length ?? 0,
          referrals: refRes.data.total ?? 0,
          matches: matchRes.data.matches?.length ?? 0,
        });
        setRecentReferrals(refRes.data.referrals ?? []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const profileComplete = user?.isProfileComplete;
  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const quickLinks = [
    { to: '/matches', icon: <Network size={20} />, label: 'View Matches', color: 'purple', desc: 'See who shares your skills' },
    { to: '/referrals', icon: <Briefcase size={20} />, label: 'Browse Referrals', color: 'cyan', desc: 'Exclusive job opportunities' },
    { to: '/connections', icon: <Users size={20} />, label: 'My Network', color: 'emerald', desc: 'People you\'ve connected with' },
    { to: '/profile/edit', icon: <CheckCircle2 size={20} />, label: 'Edit Profile', color: 'amber', desc: 'Upload CV & update skills' },
  ];

  const roleBadge = {
    student: { class: 'badge-blue', label: 'Student' },
    alumni: { class: 'badge-cyan', label: 'Alumni' },
    mentor: { class: 'badge-emerald', label: 'Mentor' },
  };

  return (
    <div className="page-content">
      <div className="page-container">
        {/* Profile Banner */}
        <div className="dashboard-hero glass-card">
          <div className="dashboard-hero-left">
            {user?.avatar ? (
              <img src={getAvatarUrl(user.avatar)} alt={user?.name} className="dash-avatar" />
            ) : (
              <div className="avatar-placeholder dash-avatar-placeholder">{initials}</div>
            )}
            <div>
              <div className="dash-welcome">Good morning ✦</div>
              <h1 className="dash-name">
                {user?.name || 'User'}
                {user?.aura && (
                  <span className="aura-badge">✨ {user.aura}</span>
                )}
              </h1>
              <div className="dash-meta">
                {user?.role && <span className={`badge ${roleBadge[user.role]?.class}`}>{roleBadge[user.role]?.label}</span>}
                {user?.branch && <span className="dash-branch">{user.branch}</span>}
                {user?.email && <span className="dash-email">{user.email}</span>}
              </div>
            </div>
          </div>
          <div className="dash-stats-row">
            <div className="stat-box">
              <div className="stat-number">{stats.connections}</div>
              <div className="stat-label">Connections</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{stats.referrals}</div>
              <div className="stat-label">Referrals</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{stats.matches}</div>
              <div className="stat-label">AI Matches</div>
            </div>
          </div>
        </div>

        {/* Incomplete Profile Warning */}
        {!profileComplete && (
          <div className="profile-alert">
            <AlertCircle size={18} />
            <span>Complete your profile and upload your CV to get AI-powered skill matches!</span>
            <Link to="/profile/edit" className="btn btn-primary btn-sm" id="complete-profile-cta">
              Complete Profile <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Skills preview */}
        {user?.skills?.length > 0 && (
          <div className="skills-section">
            <div className="section-header">
              <h2 className="section-title">Your Skills</h2>
              <Link to="/profile/edit" className="btn btn-secondary btn-sm">Edit</Link>
            </div>
            <div className="skills-chips">
              {user.skills.slice(0, 15).map((s) => (
                <span key={s} className="skill-chip">{s}</span>
              ))}
              {user.skills.length > 15 && (
                <span className="skill-chip">+{user.skills.length - 15} more</span>
              )}
            </div>
          </div>
        )}

        {/* Quick Links */}
        <div className="section-header" style={{ marginTop: 32 }}>
          <h2 className="section-title">Quick Actions</h2>
        </div>
        <div className="quick-links-grid">
          {quickLinks.map((item) => (
            <Link key={item.to} to={item.to} className={`quick-link-card glass-card accent-${item.color}`} id={`dash-${item.label.toLowerCase().replace(/\s+/g, '-')}`}>
              <div className="quick-icon">{item.icon}</div>
              <div>
                <div className="quick-label">{item.label}</div>
                <div className="quick-desc">{item.desc}</div>
              </div>
              <ArrowRight size={16} className="quick-arrow" />
            </Link>
          ))}
        </div>

        {/* Recent Referrals */}
        {recentReferrals.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <div className="section-header">
              <h2 className="section-title">Latest Referrals</h2>
              <Link to="/referrals" className="btn btn-secondary btn-sm">See All</Link>
            </div>
            <div className="referral-mini-grid">
              {recentReferrals.map((r) => (
                <div key={r._id} className="referral-mini-card glass-card">
                  <div className="ref-mini-top">
                    <div>
                      <div className="ref-company">{r.company}</div>
                      <div className="ref-role">{r.role}</div>
                    </div>
                    <span className={`badge ${r.type === 'internship' ? 'badge-cyan' : 'badge-emerald'}`}>{r.type}</span>
                  </div>
                  <div className="ref-skills">
                    {r.skills?.slice(0, 3).map((s) => (
                      <span key={s} className="skill-chip">{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
