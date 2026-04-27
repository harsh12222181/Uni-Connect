import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, User, GraduationCap, Award, UserCheck } from 'lucide-react';
import Logo from '../components/Logo';
import './AuthPage.css';

const roles = [
  { value: 'student', label: 'Student', icon: <GraduationCap size={20} />, desc: 'Currently enrolled at LPU' },
  { value: 'alumni', label: 'Alumni', icon: <Award size={20} />, desc: 'Graduated from LPU' },
  { value: 'mentor', label: 'Mentor', icon: <UserCheck size={20} />, desc: 'LPU alumni offering mentorship' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPwd, setShowPwd] = useState(false);
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const validatePassword = (pass) => {
    const hasUpper = /[A-Z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    const isLongEnough = pass.length >= 8;
    return hasUpper && hasNumber && hasSpecial && isLongEnough;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Fill in all fields');
    if (!form.email.endsWith('@lpu.in')) return toast.error('Only @lpu.in emails allowed');
    
    if (!validatePassword(form.password)) {
      return toast.error('Password must be at least 8 characters and include uppercase, number, and special character');
    }

    const result = await register(form);
    if (result.success) {
      toast.success('Account created! Welcome to UniConnect 🎉');
      navigate('/profile/edit');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card glass-card auth-card-wide">
        <div className="auth-logo-wrap">
          <Logo size="medium" />
        </div>
        <h1 className="auth-title">Join the network</h1>
        <p className="auth-sub">LPU email required · register once Always free</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrap">
                <User size={16} className="input-icon" />
                <input
                  type="text"
                  className="form-input input-with-icon"
                  placeholder="Frank Martin"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  id="reg-name"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">LPU Email</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  className="form-input input-with-icon"
                  placeholder="12345678@lpu.in"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  id="reg-email"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-input input-with-icon input-with-icon-right"
                placeholder="Upper, Number, Special (Min 8 chars)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                id="reg-password"
              />
              <button type="button" className="input-icon-right" onClick={() => setShowPwd(!showPwd)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">I am a...</label>
            <div className="role-grid">
              {roles.map((r) => (
                <label key={r.value} className={`role-option ${form.role === r.value ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={form.role === r.value}
                    onChange={() => setForm({ ...form, role: r.value })}
                    style={{ display: 'none' }}
                  />
                  <div className="role-icon-box">{r.icon}</div>
                  <div className="role-content">
                    <div className="role-label">{r.label}</div>
                    <div className="role-desc">{r.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading} id="reg-submit">
            {loading ? <span className="spinner" /> : 'Create Account →'}
          </button>
        </form>


        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
