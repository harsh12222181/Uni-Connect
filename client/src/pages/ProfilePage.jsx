import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';
import { ExternalLink, Users, GitBranch } from 'lucide-react';
import './ProfilePage.css';

const roleBadge = {
  student: { class: 'badge-blue', label: 'Student' },
  alumni: { class: 'badge-cyan', label: 'Alumni' },
  mentor: { class: 'badge-emerald', label: 'Mentor' },
};

export default function ProfilePage() {
  const { id } = useParams();
  const { user: me } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    api.get(`/users/${id}`)
      .then((r) => setProfile(r.data))
      .catch(() => toast.error('User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      await api.post('/connections/request', { receiverId: id });
      toast.success('Connection request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setConnecting(false);
    }
  };

  if (loading) return <div className="page-content"><div className="page-container" style={{ paddingTop: 120, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div></div>;
  if (!profile) return null;

  const initials = profile.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const isMe = me?._id === profile._id;

  const socials = [
    { key: 'linkedin', icon: <ExternalLink size={16} />, label: 'LinkedIn' },
    { key: 'github', icon: <GitBranch size={16} />, label: 'GitHub' },
    { key: 'instagram', icon: <ExternalLink size={16} />, label: 'Instagram' },
    { key: 'twitter', icon: <ExternalLink size={16} />, label: 'Twitter' },
  ].filter((s) => profile.socialLinks?.[s.key]);

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="profile-layout">
          {/* Profile Card */}
          <div className="profile-card glass-card">
            {profile.avatar ? (
              <img src={`http://localhost:5000${profile.avatar}`} alt={profile.name} className="profile-avatar" />
            ) : (
              <div className="avatar-placeholder profile-avatar-placeholder">{initials}</div>
            )}
            <h1 className="profile-name">
              {profile.name}
              {profile.aura && (
                <span className="aura-badge">✨ {profile.aura}</span>
              )}
            </h1>
            <span className={`badge ${roleBadge[profile.role]?.class || 'badge-blue'}`}>
              {roleBadge[profile.role]?.label}
            </span>
            {profile.branch && <p className="profile-meta">{profile.branch} · {profile.year}</p>}
            <p className="profile-email">{profile.email}</p>

            {profile.bio && <p className="profile-bio">{profile.bio}</p>}

            {/* Social Links */}
            {socials.length > 0 && (
              <div className="profile-socials">
                {socials.map(({ key, icon, label }) => (
                  <a
                    key={key}
                    href={profile.socialLinks[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-link"
                    title={label}
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="profile-actions">
              {isMe ? (
                <Link to="/profile/edit" className="btn btn-primary" id="edit-own-profile">
                  Edit Profile
                </Link>
              ) : (
                <button className="btn btn-primary" onClick={handleConnect} disabled={connecting} id="connect-btn">
                  {connecting ? <span className="spinner" /> : <><Users size={15} /> Connect</>}
                </button>
              )}
            </div>
          </div>

          {/* Skills */}
          {profile.skills?.length > 0 && (
            <div className="profile-skills glass-card">
              <h2 className="section-title" style={{ marginBottom: 16 }}>Skills</h2>
              <div className="skills-chips">
                {profile.skills.map((s) => <span key={s} className="skill-chip">{s}</span>)}
              </div>
            </div>
          )}

          {/* Connections count */}
          <div className="profile-connections-box glass-card">
            <Users size={20} color="#60a5fa" />
            <span>{profile.connections?.length || 0} connection{profile.connections?.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
