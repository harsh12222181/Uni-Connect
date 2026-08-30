import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { useCall } from '../context/CallContext';
import { useChat } from '../context/ChatContext';
import { toast } from 'react-hot-toast';
import { getAvatarUrl } from '../utils/mediaUrl';
import { 
  ExternalLink, Mail, BookOpen, Calendar, 
  Users, GitBranch, Phone, Video, MessageSquare 
} from 'lucide-react';
import './ProfilePage.css';

const roleBadge = {
  student: { class: 'badge-blue', label: '🎓 Student' },
  alumni: { class: 'badge-cyan', label: '🏆 Alumni' },
  mentor: { class: 'badge-emerald', label: '🌟 Mentor' },
};

export default function ProfilePage() {
  const { id } = useParams();
  const { user: me } = useAuthStore();
  const { startCall } = useCall();
  const { openChat } = useChat();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${id}`)
      .then((r) => setProfile(r.data))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      await api.post('/connections/request', { receiverId: profile._id || profile.id });
      toast.success('Connection request sent! 🚀');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setConnecting(false);
    }
  };

  if (loading) return <div className="page-content"><div className="page-container" style={{ paddingTop: 120, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div></div>;
  if (!profile) return null;

  const initials = profile.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const myId = me?._id || me?.id;
  const profileId = profile._id || profile.id;
  const isMe = myId && profileId && myId === profileId;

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
            <div className="profile-avatar-wrap">
              {profile.avatar ? (
                <img src={getAvatarUrl(profile.avatar)} alt={profile.name} className="profile-avatar-large" />
              ) : (
                <div className="avatar-placeholder profile-avatar-placeholder">{initials}</div>
              )}
            </div>

            <h1 className="profile-name">{profile.name}</h1>
            <span className={`badge ${roleBadge[profile.role]?.class || 'badge-blue'}`} style={{ alignSelf: 'center', marginBottom: 12 }}>
              {roleBadge[profile.role]?.label}
            </span>

            {profile.bio && <p className="profile-bio">{profile.bio}</p>}

            {/* Meta */}
            <div className="profile-meta-list">
              {profile.branch && (
                <div className="profile-meta-item">
                  <BookOpen size={16} />
                  <span>{profile.branch}</span>
                </div>
              )}
              {profile.year && (
                <div className="profile-meta-item">
                  <Calendar size={16} />
                  <span>{profile.year}</span>
                </div>
              )}
              <div className="profile-meta-item">
                <Mail size={16} />
                <span>{profile.email}</span>
              </div>
            </div>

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
            <div className="profile-actions" style={{ display: 'flex', gap: 10, flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'center', overflowX: 'auto', padding: '4px 0' }}>
              {isMe ? (
                <Link to="/profile/edit" className="btn btn-primary" id="edit-own-profile">
                  Edit Profile
                </Link>
              ) : (
                <>
                  <button
                    className="btn btn-secondary"
                    onClick={() => openChat(profile)}
                    title="Direct Chat"
                    style={{ background: 'rgba(56, 189, 248, 0.15)', borderColor: 'rgba(56, 189, 248, 0.3)', color: '#38bdf8', whiteSpace: 'nowrap' }}
                  >
                    <MessageSquare size={15} /> Chat
                  </button>
                  <button className="btn btn-primary" onClick={handleConnect} disabled={connecting} id="connect-btn" style={{ whiteSpace: 'nowrap' }}>
                    {connecting ? <span className="spinner" /> : <><Users size={15} /> Connect</>}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => startCall(profile, 'audio')}
                    title="Start Voice Call"
                    id="profile-voice-call-btn"
                    style={{ background: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.3)', color: '#34d399', whiteSpace: 'nowrap' }}
                  >
                    <Phone size={15} /> Call
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => startCall(profile, 'video')}
                    title="Start Video Call"
                    id="profile-video-call-btn"
                    style={{ background: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.3)', color: '#60a5fa', whiteSpace: 'nowrap' }}
                  >
                    <Video size={15} /> Video
                  </button>
                </>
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
