import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Link2, GitBranch, ExternalLink, Globe, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { getAvatarUrl } from '../utils/mediaUrl';
import './SocialLinksPage.css';

const PLATFORMS = [
  { id: 'linkedin', name: 'LinkedIn', icon: ExternalLink, color: '#0077b5' },
  { id: 'github', name: 'GitHub', icon: GitBranch, color: '#6e5494' },
  { id: 'twitter', name: 'Twitter / X', icon: ExternalLink, color: '#1da1f2' },
  { id: 'instagram', name: 'Instagram', icon: ExternalLink, color: '#e1306c' },
  { id: 'facebook', name: 'Facebook', icon: Globe, color: '#1877f2' },
  { id: 'youtube', name: 'YouTube', icon: Link2, color: '#ff0000' },
  { id: 'meta', name: 'Meta', icon: Globe, color: '#0668E1' },
  { id: 'website', name: 'Personal Website', icon: Link2, color: '#10b981' }
];

const SocialLinksPage = () => {
  const { user, updateUser } = useAuthStore();
  const [links, setLinks] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.socialLinks) {
      setLinks(user.socialLinks);
    }
  }, [user]);

  const handleChange = (platform, value) => {
    setLinks(prev => ({ ...prev, [platform]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await api.put('/users/me', { socialLinks: links });
      updateUser(res.data.user ?? res.data);
      toast.success('Social links updated successfully!');
    } catch (error) {
      toast.error('Failed to update links');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container page-content fade-up">
      <div className="page-hero text-center">
        <h1 className="gradient-text">Your Digital Presence</h1>
        <p>Connect your top social platforms to build your network faster.</p>
      </div>

      <div className="social-links-grid">
        <div className="glass-card social-edit-card">
          <div className="section-header">
            <h2 className="section-title">Edit Links</h2>
          </div>
          
          <div className="platforms-list">
            {PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              return (
                <div key={platform.id} className="platform-input-group">
                  <div className="platform-icon-wrap" style={{ backgroundColor: `${platform.color}15`, color: platform.color }}>
                    <Icon size={20} />
                  </div>
                  <div className="platform-input-wrapper">
                    <span className="platform-label">{platform.name}</span>
                    <input
                      type="url"
                      placeholder={`https://${platform.id}.com/yourprofile`}
                      value={links[platform.id] || ''}
                      onChange={(e) => handleChange(platform.id, e.target.value)}
                      className="form-input custom-input"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="social-actions">
            <button 
              className="btn btn-primary btn-lg full-width" 
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : <><Save size={18} /> Save Links</>}
            </button>
          </div>
        </div>

        <div className="glass-card social-preview-card">
          <div className="preview-header">
            <img src={user?.avatar ? getAvatarUrl(user.avatar) : ''} alt={user?.name} className="avatar preview-avatar" />
            <h3>{user?.name}</h3>
            <p className="gradient-text">@lpu.in</p>
          </div>

          <div className="preview-links">
            {PLATFORMS.map((platform) => {
              const url = links[platform.id];
              if (!url) return null;
              const Icon = platform.icon;
              
              return (
                <a
                  key={platform.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="preview-link-btn"
                  style={{ '--hover-color': platform.color }}
                >
                  <Icon size={20} />
                  <span>{platform.name}</span>
                </a>
              );
            })}
            {Object.values(links).every(v => !v) && (
              <div className="empty-state">
                <Globe size={40} />
                <p>Add links to see your preview here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialLinksPage;
