import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import {
  Eye, EyeOff, Mail, Lock, User,
  GraduationCap, Award, UserCheck,
  ShieldCheck, RotateCcw, ArrowRight
} from 'lucide-react';
import Logo from '../components/Logo';
import './AuthPage.css';

const roles = [
  { value: 'student', label: 'Student',  icon: <GraduationCap size={20} />, desc: 'Currently enrolled at LPU' },
  { value: 'alumni',  label: 'Alumni',   icon: <Award size={20} />,         desc: 'Graduated from LPU' },
  { value: 'mentor',  label: 'Mentor',   icon: <UserCheck size={20} />,     desc: 'LPU alumni offering mentorship' },
];

export default function RegisterPage() {
  const [step, setStep]       = useState('form');   // 'form' | 'otp'
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'student' });
  const [otp, setOtp]         = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  /* ── password rules ── */
  const validatePassword = (pass) => {
    return (
      /[A-Z]/.test(pass) &&
      /[0-9]/.test(pass) &&
      /[!@#$%^&*(),.?":{}|<>]/.test(pass) &&
      pass.length >= 8
    );
  };

  /* ── STEP 1: submit registration form ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Fill in all fields');
    if (!/^[a-zA-Z0-9._%+-]+@lpu\.in$/i.test(form.email.trim())) {
      return toast.error('Access restricted: Only official @lpu.in email addresses are allowed');
    }
    if (!validatePassword(form.password)) {
      return toast.error('Password must be ≥8 chars with uppercase, number & special character');
    }

    const result = await register(form);
    if (result.success) {
      toast.success('OTP sent to your LPU email! 📬');
      setStep('otp');
    } else {
      toast.error(result.message);
    }
  };

  /* ── STEP 2: verify OTP ── */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otp.trim();
    if (code.length !== 6 || !/^\d{6}$/.test(code)) {
      return toast.error('Enter the 6-digit code from your email');
    }

    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({
      email: form.email,
      token: code,
      type:  'signup',
    });
    setVerifying(false);

    if (error) {
      toast.error(error.message || 'Invalid or expired OTP');
      return;
    }

    // Sign out so the user starts a clean session at /login
    await supabase.auth.signOut();
    toast.success('Email verified! Please sign in to continue 🎉');
    navigate('/login');
  };

  /* ── Resend OTP ── */
  const handleResend = async () => {
    setResending(true);
    const { error } = await supabase.auth.resend({
      type:  'signup',
      email: form.email,
    });
    setResending(false);
    if (error) {
      toast.error(error.message || 'Failed to resend OTP');
    } else {
      toast.success('New OTP sent! Check your inbox 📬');
      setOtp('');
    }
  };

  /* ════════════════════════════════════════════
     OTP STEP UI
  ════════════════════════════════════════════ */
  if (step === 'otp') {
    return (
      <div className="auth-page">
        <div className="auth-bg" />
        <div className="auth-card glass-card" style={{ maxWidth: 460 }}>
          <div className="auth-logo-wrap">
            <Logo size="medium" />
          </div>

          {/* Icon */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(139,92,246,0.15)',
              border: '1px solid rgba(139,92,246,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ShieldCheck size={30} color="#60a5fa" />
            </div>
          </div>

          <h1 className="auth-title">Verify your email</h1>
          <p className="auth-sub" style={{ marginBottom: 8 }}>
            We sent a 6-digit code to
          </p>
          <p style={{
            textAlign: 'center', fontWeight: 600, color: '#60a5fa',
            fontSize: 15, marginBottom: 32, wordBreak: 'break-all'
          }}>
            {form.email}
          </p>

          <form onSubmit={handleVerifyOtp} className="auth-form">
            <div className="form-group">
              <label className="form-label">6-Digit OTP Code</label>
              <div className="input-icon-wrap">
                <ShieldCheck size={16} className="input-icon" />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  className="form-input input-with-icon"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  id="otp-input"
                  autoFocus
                  style={{ letterSpacing: '0.3em', fontSize: 20, textAlign: 'center' }}
                />
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, textAlign: 'center' }}>
                Check your spam folder if you don't see it
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg auth-submit"
              disabled={verifying || otp.length !== 6}
              id="otp-submit"
            >
              {verifying
                ? <span className="spinner" />
                : <><ShieldCheck size={18} style={{ marginRight: 8 }} />Verify & Continue</>
              }
            </button>
          </form>

          {/* Resend */}
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button
              onClick={handleResend}
              disabled={resending}
              style={{
                background: 'none', border: 'none', color: '#60a5fa',
                cursor: 'pointer', fontSize: 14, fontWeight: 500,
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
              id="otp-resend"
            >
              {resending
                ? <span className="spinner" style={{ width: 14, height: 14 }} />
                : <RotateCcw size={14} />
              }
              Resend OTP
            </button>
          </div>

          {/* Back */}
          <p className="auth-switch" style={{ marginTop: 16 }}>
            Wrong email?{' '}
            <button
              onClick={() => { setStep('form'); setOtp(''); }}
              style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontWeight: 500, fontSize: 14 }}
            >
              Go back
            </button>
          </p>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════
     REGISTRATION FORM (STEP 1)
  ════════════════════════════════════════════ */
  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card glass-card auth-card-wide">
        <div className="auth-logo-wrap">
          <Logo size="medium" />
        </div>
        <h1 className="auth-title">Join the network</h1>
        <p className="auth-sub">Exclusively for LPU community · Register once · Always free</p>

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
              <label className="form-label">LPU Email (@lpu.in)</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  className="form-input input-with-icon"
                  placeholder="yourname@lpu.in"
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

          {/* Info note about OTP */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            background: 'rgba(139,92,246,0.08)',
            border: '1px solid rgba(139,92,246,0.2)',
            borderRadius: 10, padding: '12px 14px',
          }}>
            <ShieldCheck size={16} color="#60a5fa" style={{ marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              A <strong style={{ color: '#60a5fa' }}>6-digit verification code</strong> will be sent
              to your email to confirm your identity.
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg auth-submit"
            disabled={loading}
            id="reg-submit"
          >
            {loading
              ? <span className="spinner" />
              : <><ArrowRight size={18} style={{ marginRight: 8 }} />Create Account & Send OTP</>
            }
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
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
            id="try-without-login-reg-btn"
          >
            Try without login
          </button>
        </div>
      </div>
    </div>
  );
}
