import { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { getAvatarUrl } from '../utils/mediaUrl';
import {
  Plus, X, Briefcase, ExternalLink, Search, Trash2, Clock, Globe, Users, Star
} from 'lucide-react';
import TiltCard from '../components/TiltCard';
import './ReferralsPage.css';

const JOB_TYPES = ['full-time', 'internship', 'part-time', 'contract'];

// ─── Duration presets ─────────────────────────────────────────────────────────
const DURATION_PRESETS = [
  { label: '24h', hours: 24 },
  { label: '48h', hours: 48 },
  { label: '72h', hours: 72 },
  { label: '7 days', hours: 168 },
  { label: 'Custom', hours: null },
];

function addHours(h) {
  const d = new Date();
  d.setHours(d.getHours() + h);
  return d.toISOString().slice(0, 10);
}

// ─── Time-remaining string ────────────────────────────────────────────────────
function timeRemaining(expiryIso) {
  if (!expiryIso) return null;
  const diff = new Date(expiryIso) - Date.now();
  if (diff <= 0) return 'Expired';
  const days  = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

// ─── Progress bar width (0-100) ───────────────────────────────────────────────
function storyProgress(createdIso, expiryIso) {
  if (!expiryIso || !createdIso) return null;
  const total    = new Date(expiryIso) - new Date(createdIso);
  const elapsed  = Date.now()          - new Date(createdIso);
  const pct      = Math.max(0, Math.min(100, 100 - (elapsed / total) * 100));
  return pct;
}

// ─── Visibility badges ────────────────────────────────────────────────────────
const VISIBILITY_META = {
  public:       { icon: <Globe size={11} />,  label: 'Public',       cls: 'vis-public'       },
  circle:       { icon: <Users size={11} />,  label: 'Circle',       cls: 'vis-circle'       },
  close_circle: { icon: <Star  size={11} />,  label: 'Close Circle', cls: 'vis-close-circle' },
};

export default function ReferralsPage() {
  const { user: currentUser } = useAuthStore();
  const [referrals, setReferrals]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [search, setSearch]           = useState('');
  const [typeFilter, setTypeFilter]   = useState('');
  const [durationPreset, setDurationPreset] = useState(null); // hours or null
  const [form, setForm] = useState({
    company: '', role: '', description: '', applyLink: '',
    deadline: '', location: 'Remote', type: 'full-time', skills: [],
    visibility_tier: 'public', expiry_date: ''
  });
  const [skillInput, setSkillInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting]     = useState({});

  // ── Fetch referrals ────────────────────────────────────────────────────────
  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search)     params.set('search', search);
      if (typeFilter) params.set('type',   typeFilter);
      const res = await api.get(`/referrals?${params}`);
      setReferrals(res.data.referrals || []);
    } catch {
      toast.error('Failed to load referrals');
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => { fetchReferrals(); }, [fetchReferrals]);

  // ── Duration preset handler ────────────────────────────────────────────────
  const applyDurationPreset = (preset) => {
    setDurationPreset(preset.hours);
    if (preset.hours !== null) {
      setForm((f) => ({ ...f, expiry_date: addHours(preset.hours) }));
    }
  };

  // ── Skills ─────────────────────────────────────────────────────────────────
  const addSkill = () => {
    const t = skillInput.trim().toLowerCase();
    if (t && !form.skills.includes(t)) setForm({ ...form, skills: [...form.skills, t] });
    setSkillInput('');
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company || !form.role || !form.description) return toast.error('Fill required fields');
    setSubmitting(true);
    try {
      await api.post('/referrals', form);
      toast.success('Referral posted! 🎉');
      setShowForm(false);
      setForm({ company: '', role: '', description: '', applyLink: '', deadline: '', location: 'Remote', type: 'full-time', skills: [], visibility_tier: 'public', expiry_date: '' });
      setDurationPreset(null);
      fetchReferrals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Post failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete own referral ────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this referral?')) return;
    setDeleting((d) => ({ ...d, [id]: true }));
    try {
      await api.delete(`/referrals/${id}`);
      toast.success('Referral deleted');
      setReferrals((prev) => prev.filter((r) => r._id !== id));
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting((d) => ({ ...d, [id]: false }));
    }
  };

  // ── Apply / Request ────────────────────────────────────────────────────────
  const handleApply = async (id) => {
    try {
      await api.post(`/referrals/${id}/apply`);
      toast.success('Applied successfully! 🚀');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Already applied');
    }
  };

  const typeBadge = {
    'full-time': 'badge-emerald',
    internship:  'badge-cyan',
    'part-time': 'badge-amber',
    contract:    'badge-pink',
  };

  const myId = currentUser?._id || currentUser?.id;

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="page-hero">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1>📬 Referrals Board</h1>
              <p>Exclusive opportunities posted by LPU alumni — get referred, not just hired</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} id="post-referral-btn">
              {showForm ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Post Referral</>}
            </button>
          </div>
        </div>

        {/* ── Post Form ─────────────────────────────────────────────────────── */}
        {showForm && (
          <div className="referral-form-card glass-card">
            <h2 style={{ marginBottom: 20 }}>Post a Referral</h2>
            <form onSubmit={handleSubmit} className="referral-form-grid">
              <div className="form-group">
                <label className="form-label">Company *</label>
                <input className="form-input" placeholder="Google" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} id="ref-company" />
              </div>
              <div className="form-group">
                <label className="form-label">Role *</label>
                <input className="form-input" placeholder="Software Engineer" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} id="ref-role" />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} id="ref-type">
                  {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Visibility</label>
                <select className="form-select" value={form.visibility_tier} onChange={(e) => setForm({ ...form, visibility_tier: e.target.value })} id="ref-visibility">
                  <option value="public">🌐 Public (Everyone)</option>
                  <option value="circle">👥 My Circle (All Connections)</option>
                  <option value="close_circle">⭐ Close Circle Only</option>
                </select>
              </div>

              {/* Duration picker */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Story Duration</label>
                <div className="duration-chips">
                  {DURATION_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      className={`duration-chip ${durationPreset === p.hours && p.hours !== null ? 'active' : ''} ${p.hours === null && durationPreset === null && form.expiry_date ? 'active' : ''}`}
                      onClick={() => applyDurationPreset(p)}
                      id={`duration-${p.label}`}
                    >
                      <Clock size={11} /> {p.label}
                    </button>
                  ))}
                </div>
                {/* Custom date or shows pre-filled date */}
                {(durationPreset === null || form.expiry_date) && (
                  <input
                    type="date"
                    className="form-input"
                    style={{ marginTop: 8 }}
                    value={form.expiry_date}
                    onChange={(e) => { setForm({ ...form, expiry_date: e.target.value }); setDurationPreset(null); }}
                    id="ref-expiry"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" placeholder="Remote / Bangalore" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} id="ref-location" />
              </div>
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input type="date" className="form-input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} id="ref-deadline" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" placeholder="Describe the role, what you're looking for, referral process..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} id="ref-desc" />
              </div>
              <div className="form-group">
                <label className="form-label">Apply Link</label>
                <input className="form-input" placeholder="https://careers.google.com/..." value={form.applyLink} onChange={(e) => setForm({ ...form, applyLink: e.target.value })} id="ref-link" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Required Skills</label>
                <div className="tags-container">
                  {form.skills.map((s) => (
                    <span key={s} className="tag-item">
                      {s}<span className="tag-remove" onClick={() => setForm({ ...form, skills: form.skills.filter((x) => x !== s) })}>×</span>
                    </span>
                  ))}
                  <input
                    className="tag-input-field"
                    placeholder="Add skill and press Enter"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    id="ref-skill-input"
                  />
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-referral">
                  {submitting ? <span className="spinner" /> : 'Post Referral'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Search & Filter ────────────────────────────────────────────────── */}
        <div className="ref-toolbar">
          <div className="ref-search">
            <Search size={16} className="ref-search-icon" />
            <input
              className="form-input"
              placeholder="Search company, role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="ref-search"
            />
          </div>
          <div className="matches-filters">
            <button className={`filter-pill ${typeFilter === '' ? 'active' : ''}`} onClick={() => setTypeFilter('')}>All</button>
            {JOB_TYPES.map((t) => (
              <button key={t} className={`filter-pill ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)} id={`ref-filter-${t}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* ── Referrals Stories ─────────────────────────────────────────────── */}
        {loading ? (
          <div className="centered-spinner"><div className="spinner" /></div>
        ) : referrals.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={48} />
            <h3>No referrals yet</h3>
            <p>Be the first to post one for your network!</p>
          </div>
        ) : (
          <div className="stories-container">
            {referrals.map((r) => {
              const progress = storyProgress(r.created_at || r.createdAt, r.expiry_date);
              const timeLeft = timeRemaining(r.expiry_date);
              const visMeta  = VISIBILITY_META[r.visibility_tier] || VISIBILITY_META.public;
              const isOwner  = myId && (r.posted_by === myId || r.postedBy?._id === myId || r.postedBy?.id === myId);

              return (
                <TiltCard key={r._id} className="story-card" id={`referral-${r._id}`}>
                  {/* ── Progress Bar ── */}
                  {progress !== null && (
                    <div className="story-progress-track">
                      <div
                        className="story-progress-bar"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  <div className="story-bg-gradient" />

                  <div className="story-content">
                    {/* ── Header ── */}
                    <div className="story-header">
                      <div className="story-poster">
                        <div className="story-avatar">
                          {r.postedBy?.avatar ? (
                            <img src={getAvatarUrl(r.postedBy.avatar)} alt="Avatar" />
                          ) : (
                            r.postedBy?.name?.[0]?.toUpperCase() || 'U'
                          )}
                        </div>
                        <div className="story-poster-info">
                          <span className="story-poster-name">{r.postedBy?.name || 'Unknown'}</span>
                          <span className="story-time">
                            {new Date(r.created_at || r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            {timeLeft && <span className="story-expiry"> · {timeLeft}</span>}
                          </span>
                        </div>
                      </div>
                      <div className="story-header-right">
                        <span className={`story-badge ${typeBadge[r.type] || 'badge-blue'}`}>{r.type}</span>
                        <span className={`vis-badge ${visMeta.cls}`} title={visMeta.label}>
                          {visMeta.icon} {visMeta.label}
                        </span>
                        {isOwner && (
                          <button
                            className="story-delete-btn"
                            onClick={() => handleDelete(r._id)}
                            disabled={deleting[r._id]}
                            title="Delete referral"
                            id={`delete-ref-${r._id}`}
                          >
                            {deleting[r._id] ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <Trash2 size={14} />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* ── Body ── */}
                    <div className="story-body">
                      <h2 className="story-company">{r.company}</h2>
                      <h3 className="story-role">{r.role}</h3>
                      <p className="story-desc">
                        {r.description.length > 150 ? r.description.slice(0, 150) + '...' : r.description}
                      </p>
                      {r.skills?.length > 0 && (
                        <div className="story-skills">
                          {r.skills.slice(0, 3).map((s) => <span key={s} className="story-skill-chip">{s}</span>)}
                        </div>
                      )}
                    </div>

                    {/* ── Footer ── */}
                    <div className="story-footer">
                      {(r.apply_link || r.applyLink) ? (
                        <a
                          href={r.apply_link || r.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary story-btn"
                          style={{ flex: 1, textAlign: 'center' }}
                          id={`ref-apply-link-${r._id}`}
                        >
                          <ExternalLink size={16} style={{ marginRight: 6 }} /> Apply
                        </a>
                      ) : null}
                      {!isOwner && (
                        <button
                          className="btn btn-primary story-btn"
                          style={{ flex: 1 }}
                          onClick={() => handleApply(r._id)}
                          id={`ref-connect-${r._id}`}
                        >
                          Request Referral
                        </button>
                      )}
                    </div>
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
