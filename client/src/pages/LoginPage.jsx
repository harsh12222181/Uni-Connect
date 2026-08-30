import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import Logo from '../components/Logo';
import './AuthPage.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimEmail = form.email.trim().toLowerCase();
    if (!trimEmail || !form.password) return toast.error('Fill in all fields');
    if (!/^[a-zA-Z0-9._%+-]+@lpu\.in$/i.test(trimEmail)) {
      return toast.error('Access restricted: Only @lpu.in email addresses are allowed');
    }
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    const result = await login(trimEmail, form.password);
    if (result.success) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card glass-card">
        <div className="auth-logo-wrap">
          <Logo size="medium" />
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in with your LPU account (@lpu.in)</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">LPU Email</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" />
              <input
                type="email"
                className="form-input input-with-icon"
                placeholder="yourname@lpu.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                id="login-email"
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="form-label" style={{ margin: 0 }}>Password</label>
              <Link
                to="/forgot-password"
                style={{ fontSize: 12, color: '#60a5fa', textDecoration: 'none', fontWeight: 500 }}
                id="forgot-password-link"
              >
                Forgot password?
              </Link>
            </div>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-input input-with-icon input-with-icon-right"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                id="login-password"
              />
              <button type="button" className="input-icon-right" onClick={() => setShowPwd(!showPwd)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading} id="login-submit">
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>

        <div style={{ textAlign: 'center', marginTop: 15 }}>
          <button 
            type="button" 
            onClick={async () => {
              const { useAuthStore } = await import('../store/authStore');
              await useAuthStore.getState().guestLogin();
              navigate('/dashboard');
            }}
            className="btn btn-secondary"
            style={{ width: '100%', maxWidth: '300px', margin: '0 auto', display: 'flex', justifyContent: 'center' }}
            id="try-without-login-btn"
          >
            Try without login
          </button>
        </div>
      </div>
    </div>
  );
}
