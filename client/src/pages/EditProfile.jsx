import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { useDropzone } from 'react-dropzone';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { getAvatarUrl } from '../utils/mediaUrl';
import { Upload, FileText, Link as LinkIcon, Save, X, Plus, GitBranch } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
import './EditProfile.css';

const BRANCHES = ['CSE', 'CSE-AI', 'CSE-DS', 'IT', 'ECE', 'ME', 'CE', 'MBA', 'MCA', 'Other'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni'];

export default function EditProfile() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    name: '', bio: '', branch: '', year: '', role: 'student',
    socialLinks: { linkedin: '', github: '', instagram: '', twitter: '' },
  });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cvFile, setCvFile] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        branch: user.branch || '',
        year: user.year || '',
        role: user.role || 'student',
        socialLinks: {
          linkedin: user.socialLinks?.linkedin || '',
          github: user.socialLinks?.github || '',
          instagram: user.socialLinks?.instagram || '',
          twitter: user.socialLinks?.twitter || '',
        },
      });
      setSkills(user.skills || []);
    }
  }, [user]);

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) setCvFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  });

  const addSkill = () => {
    const trimmed = skillInput.trim().toLowerCase();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const removeSkill = (s) => setSkills(skills.filter((sk) => sk !== s));

  const handleUploadCV = async () => {
    if (!cvFile) return;
    setUploading(true);
    
    try {
      // 1. Edge computing: Extract text from PDF on the client
      const arrayBuffer = await cvFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let rawText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        rawText += pageText + '\\n';
      }

      if (!rawText.trim()) {
        throw new Error("Could not extract any text from this PDF.");
      }

      // 2. Send only the extracted text to the backend for skill matching
      const res = await api.post('/users/process-cv-text', { rawText });
      
      toast.success(`CV processed locally! Found ${res.data.skills?.length ?? 0} skills`);
      updateUser({ skills: res.data.user?.skills ?? res.data.skills });
      setSkills(res.data.user?.skills ?? res.data.skills ?? []);
      setCvFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Processing failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/me', { ...form, skills });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="page-hero">
          <h1>Edit Profile</h1>
          <p>Keep your profile up to date to get better matches and opportunities</p>
        </div>

        <div className="edit-layout">
          {/* LEFT: Profile Info */}
          <div className="edit-main">
            {/* Basic Info */}
            <section className="edit-section glass-card">
              <h2 className="edit-section-title">Basic Information</h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} id="edit-name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} id="edit-role">
                    <option value="student">Student</option>
                    <option value="alumni">Alumni</option>
                    <option value="mentor">Mentor</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Branch / Program</label>
                  <select className="form-select" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} id="edit-branch">
                    <option value="">Select branch</option>
                    {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Year</label>
                  <select className="form-select" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} id="edit-year">
                    <option value="">Select year</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 16 }}>
                <label className="form-label">Bio</label>
                <textarea
                  className="form-textarea"
                  placeholder="Tell your story — what you're building, learning, or looking for..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  id="edit-bio"
                />
              </div>
            </section>

            {/* Social Links */}
            <section className="edit-section glass-card">
              <h2 className="edit-section-title">Social Links</h2>
              <div className="form-grid-2">
                {[
                  { key: 'linkedin', icon: <LinkIcon size={15} />, placeholder: 'https://linkedin.com/in/yourname' },
                  { key: 'github', icon: <GitBranch size={15} />, placeholder: 'https://github.com/yourname' },
                  { key: 'instagram', icon: <LinkIcon size={15} />, placeholder: 'https://instagram.com/yourname' },
                  { key: 'twitter', icon: <LinkIcon size={15} />, placeholder: 'https://x.com/yourname' },
                ].map(({ key, icon, placeholder }) => (
                  <div key={key} className="form-group">
                    <label className="form-label capitalize">{icon} {key}</label>
                    <input
                      className="form-input"
                      placeholder={placeholder}
                      value={form.socialLinks[key]}
                      onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [key]: e.target.value } })}
                      id={`edit-social-${key}`}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="edit-section glass-card">
              <h2 className="edit-section-title">Skills</h2>
              <p className="edit-hint">Add skills manually or upload your CV for auto-extraction</p>
              <div className="tags-container">
                {skills.map((s) => (
                  <span key={s} className="tag-item">
                    {s}
                    <span className="tag-remove" onClick={() => removeSkill(s)}>×</span>
                  </span>
                ))}
                <input
                  className="tag-input-field"
                  placeholder="Type a skill and press Enter..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  id="edit-skill-input"
                />
              </div>
              <button className="btn btn-ghost btn-sm" onClick={addSkill} style={{ marginTop: 8 }} id="add-skill-btn">
                <Plus size={14} /> Add Skill
              </button>
            </section>

            <div className="edit-save-row">
              <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving} id="save-profile-btn">
                {saving ? <span className="spinner" /> : <><Save size={16} /> Save Profile</>}
              </button>
            </div>
          </div>

          {/* RIGHT: CV Upload */}
          <div className="edit-sidebar">
            <section className="edit-section glass-card">
              <h2 className="edit-section-title">CV Upload</h2>
              <p className="edit-hint">Upload your PDF CV and we'll auto-extract your skills using AI</p>

              <div {...getRootProps()} className={`cv-dropzone ${isDragActive ? 'active' : ''} ${cvFile ? 'has-file' : ''}`} id="cv-dropzone">
                <input {...getInputProps()} id="cv-file-input" />
                {cvFile ? (
                  <div className="cv-file-selected">
                    <FileText size={28} color="#60a5fa" />
                    <span className="cv-filename">{cvFile.name}</span>
                    <span className="cv-size">{(cvFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                ) : (
                  <div className="cv-drop-prompt">
                    <Upload size={32} color="#64748b" />
                    <p>{isDragActive ? 'Drop it here!' : 'Drag & drop your PDF CV'}</p>
                    <span>or click to browse</span>
                  </div>
                )}
              </div>

              {user?.cvPath && !cvFile && (
                <div className="cv-existing">
                  <FileText size={14} /> CV already uploaded
                </div>
              )}

              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 12 }}
                onClick={handleUploadCV}
                disabled={!cvFile || uploading}
                id="upload-cv-btn"
              >
                {uploading ? <><span className="spinner" /> Processing...</> : <><Upload size={15} /> Upload & Extract Skills</>}
              </button>
            </section>

            {/* Avatar section */}
            <section className="edit-section glass-card">
              <h2 className="edit-section-title">Profile Picture</h2>
              <div className="avatar-center">
                {user?.avatar ? (
                  <img src={getAvatarUrl(user.avatar)} alt="Avatar" className="avatar-preview" />
                ) : (
                  <div className="avatar-placeholder avatar-preview-placeholder">{initials}</div>
                )}
              </div>
              <AvatarUploader onSuccess={(av) => updateUser({ avatar: av })} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function AvatarUploader({ onSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => setFile(e.target.files[0]);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await api.post('/users/upload-avatar', fd);
      toast.success('Avatar updated!');
      onSuccess(res.data.avatar);
      setFile(null);
    } catch {
      toast.error('Avatar upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="avatar-upload-row">
      <input type="file" accept="image/*" onChange={handleChange} id="avatar-file-input" style={{ display: 'none' }} />
      <label htmlFor="avatar-file-input" className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
        {file ? file.name.slice(0, 18) + '...' : 'Choose Image'}
      </label>
      {file && (
        <button className="btn btn-primary btn-sm" onClick={handleUpload} disabled={uploading} id="upload-avatar-btn">
          {uploading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Upload'}
        </button>
      )}
    </div>
  );
}
