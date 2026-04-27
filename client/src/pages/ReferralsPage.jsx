import { useEffect, useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { Plus, X, Briefcase, MapPin, Calendar, ExternalLink, Search } from 'lucide-react';
import './ReferralsPage.css';

const JOB_TYPES = ['full-time', 'internship', 'part-time', 'contract'];

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState({
    company: '', role: '', description: '', applyLink: '',
    deadline: '', location: 'Remote', type: 'full-time', skills: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReferrals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (typeFilter) params.set('type', typeFilter);
      const res = await api.get(`/referrals?${params}`);
      setReferrals(res.data.referrals);
    } catch {
      toast.error('Failed to load referrals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReferrals(); }, [search, typeFilter]);

  const addSkill = () => {
    const t = skillInput.trim().toLowerCase();
    if (t && !form.skills.includes(t)) setForm({ ...form, skills: [...form.skills, t] });
    setSkillInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company || !form.role || !form.description) return toast.error('Fill required fields');
    setSubmitting(true);
    try {
      await api.post('/referrals', form);
      toast.success('Referral posted!');
      setShowForm(false);
      setForm({ company: '', role: '', description: '', applyLink: '', deadline: '', location: 'Remote', type: 'full-time', skills: [] });
      fetchReferrals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Post failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApply = async (id) => {
    try {
      await api.post(`/referrals/${id}/apply`);
      toast.success('Applied successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Already applied');
    }
  };

  const typeBadge = { 'full-time': 'badge-emerald', internship: 'badge-cyan', 'part-time': 'badge-amber', contract: 'badge-pink' };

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

        {/* Post Form */}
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
                <label className="form-label">Location</label>
                <input className="form-input" placeholder="Remote / Bangalore" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} id="ref-location" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" placeholder="Describe the role, what you're looking for, referral process..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} id="ref-desc" />
              </div>
              <div className="form-group">
                <label className="form-label">Apply Link</label>
                <input className="form-input" placeholder="https://careers.google.com/..." value={form.applyLink} onChange={(e) => setForm({ ...form, applyLink: e.target.value })} id="ref-link" />
              </div>
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input type="date" className="form-input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} id="ref-deadline" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Required Skills</label>
                <div className="tags-container">
                  {form.skills.map((s) => (
                    <span key={s} className="tag-item">{s}<span className="tag-remove" onClick={() => setForm({ ...form, skills: form.skills.filter((x) => x !== s) })}>×</span></span>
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

        {/* Search & Filter */}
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

        {/* Referrals List */}
        {loading ? (
          <div className="centered-spinner"><div className="spinner" /></div>
        ) : referrals.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={48} />
            <h3>No referrals yet</h3>
            <p>Be the first to post one for your network!</p>
          </div>
        ) : (
          <div className="referrals-grid">
            {referrals.map((r) => (
              <div key={r._id} className="referral-card glass-card" id={`referral-${r._id}`}>
                <div className="ref-card-header">
                  <div>
                    <h3 className="ref-card-company">{r.company}</h3>
                    <p className="ref-card-role">{r.role}</p>
                  </div>
                  <span className={`badge ${typeBadge[r.type] || 'badge-purple'}`}>{r.type}</span>
                </div>

                <p className="ref-card-desc">{r.description.slice(0, 120)}{r.description.length > 120 ? '...' : ''}</p>

                <div className="ref-card-meta">
                  <span className="ref-meta-item"><MapPin size={12} />{r.location}</span>
                  {r.deadline && (
                    <span className="ref-meta-item">
                      <Calendar size={12} />
                      {new Date(r.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </div>

                {r.skills?.length > 0 && (
                  <div className="skills-chips" style={{ marginTop: 12 }}>
                    {r.skills.slice(0, 4).map((s) => <span key={s} className="skill-chip">{s}</span>)}
                    {r.skills.length > 4 && <span className="skill-chip">+{r.skills.length - 4}</span>}
                  </div>
                )}

                <div className="ref-card-footer">
                  <div className="ref-posted-by">
                    <div className="avatar-placeholder" style={{ width: 24, height: 24, fontSize: 10 }}>
                      {r.postedBy?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span>{r.postedBy?.name || 'Unknown'}</span>
                  </div>
                  <div className="ref-actions">
                    {r.applyLink && (
                      <a href={r.applyLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" id={`ref-apply-link-${r._id}`}>
                        <ExternalLink size={12} /> Apply
                      </a>
                    )}
                    <button className="btn btn-primary btn-sm" onClick={() => handleApply(r._id)} id={`ref-connect-${r._id}`}>
                      Request Referral
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
