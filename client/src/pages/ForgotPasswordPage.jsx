import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import {
  KeyRound, Mail, Lock, Eye, EyeOff,
  ShieldCheck, RotateCcw, ArrowRight, ArrowLeft
} from 'lucide-react';
import Logo from '../components/Logo';
import './AuthPage.css';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState('email'); // 'email' | 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const navigate = useNavigate();

  // Listen for Supabase password recovery link hash (if user clicked email link)
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setStep('reset');
        toast.success('Please enter your new password');
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const validatePassword = (pass) => {
    return (
      /[A-Z]/.test(pass) &&
      /[0-9]/.test(pass) &&
      /[!@#$%^&*(),.?":{}|<>]/.test(pass) &&
      pass.length >= 8
    );
  };

  /* ── STEP 1: Send Reset OTP / Link ── */
  const handleSendResetEmail = async (e) => {
    e.preventDefault();
    const trimEmail = email.trim().toLowerCase();
    if (!trimEmail) return toast.error('Please enter your email');
    if (!/^[a-zA-Z0-9._%+-]+@lpu\.in$/i.test(trimEmail)) {
      return toast.error('Access restricted: Only @lpu.in email addresses are allowed');
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimEmail, {
      redirectTo: `${window.location.origin}/forgot-password`,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || 'Failed to send password reset code');
      return;
    }

    toast.success('Reset code sent to your LPU email! 📬');
    setStep('reset');
  };

  /* ── STEP 2: Verify OTP and Update Password ── */
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const trimEmail = email.trim().toLowerCase();
    const code = otp.trim();

    if (!code && !supabase.auth.getSession()) {
      return toast.error('Please enter the 6-digit OTP code sent to your email');
    }
    if (code && (code.length !== 6 || !/^\d{6}$/.test(code))) {
      return toast.error('Enter a valid 6-digit OTP code');
    }
    if (!password) return toast.error('Please enter your new password');
    if (!validatePassword(password)) {
      return toast.error('Password must be ≥8 chars with uppercase, number & special character');
    }
    if (password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);

    try {
      // If code was entered, verify OTP first
      if (code) {
        const { error: otpError } = await supabase.auth.verifyOtp({
          email: trimEmail,
          token: code,
          type: 'recovery',
        });

        if (otpError) {
          setLoading(false);
          return toast.error(otpError.message || 'Invalid or expired OTP code');
        }
      }

      // Update the user password in Supabase
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        setLoading(false);
        return toast.error(updateError.message || 'Failed to reset password');
      }

      // Sign out to clear recovery session and encourage clean login
      await supabase.auth.signOut();
      setLoading(false);

      toast.success('Password reset successfully! Please sign in 🎉');
      navigate('/login');
    } catch (err) {
      setLoading(false);
      toast.error(err.message || 'Something went wrong');
    }
  };

  /* ── Resend OTP ── */
  const handleResend = async () => {
    const trimEmail = email.trim().toLowerCase();
    if (!trimEmail) return toast.error('Please enter your email');

    setResending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimEmail, {
      redirectTo: `${window.location.origin}/forgot-password`,
    });
    setResending(false);

    if (error) {
      toast.error(error.message || 'Failed to resend reset code');
    } else {
      toast.success('New reset code sent! Check your inbox 📬');
      setOtp('');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card glass-card">
        <div className="auth-logo-wrap">
          <Logo size="medium" />
        </div>

        {step === 'email' ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <KeyRound size={28} color="#60a5fa" />
              </div>
            </div>

            <h1 className="auth-title">Reset Password</h1>
            <p className="auth-sub">
              Enter your registered @lpu.in email to receive a password reset verification code.
            </p>

            <form onSubmit={handleSendResetEmail} className="auth-form">
              <div className="form-group">
                <label className="form-label">LPU Email</label>
                <div className="input-icon-wrap">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    className="form-input input-with-icon"
                    placeholder="yourname@lpu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    id="forgot-email"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg auth-submit"
                disabled={loading}
                id="send-reset-btn"
              >
                {loading ? <span className="spinner" /> : (
                  <><ArrowRight size={18} style={{ marginRight: 8 }} />Send Reset Code</>
                )}
              </button>
            </form>

            <p className="auth-switch" style={{ marginTop: 24 }}>
              Remember your password? <Link to="/login">Sign in</Link>
            </p>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ShieldCheck size={28} color="#34d399" />
              </div>
            </div>

            <h1 className="auth-title">Set New Password</h1>
            <p className="auth-sub" style={{ marginBottom: 8 }}>
              Enter the 6-digit code sent to
            </p>
            <p style={{
              textAlign: 'center', fontWeight: 600, color: '#60a5fa',
              fontSize: 14, marginBottom: 24, wordBreak: 'break-all'
            }}>
              {email}
            </p>

            <form onSubmit={handleResetPassword} className="auth-form">
              <div className="form-group">
                <label className="form-label">6-Digit Reset Code (OTP)</label>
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
                    id="reset-otp"
                    style={{ letterSpacing: '0.25em', fontSize: 18, textAlign: 'center' }}
                    autoFocus
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="form-input input-with-icon input-with-icon-right"
                    placeholder="Upper, Number, Special (Min 8 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    id="new-password"
                  />
                  <button type="button" className="input-icon-right" onClick={() => setShowPwd(!showPwd)}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    type={showConfirmPwd ? 'text' : 'password'}
                    className="form-input input-with-icon input-with-icon-right"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    id="confirm-password"
                  />
                  <button type="button" className="input-icon-right" onClick={() => setShowConfirmPwd(!showConfirmPwd)}>
                    {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg auth-submit"
                disabled={loading}
                id="reset-submit-btn"
              >
                {loading ? <span className="spinner" /> : 'Update & Save Password'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                onClick={handleResend}
                disabled={resending}
                style={{
                  background: 'none', border: 'none', color: '#60a5fa',
                  cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
                id="reset-resend"
              >
                {resending ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <RotateCcw size={13} />}
                Resend Code
              </button>
            </div>

            <p className="auth-switch" style={{ marginTop: 14 }}>
              <button
                onClick={() => { setStep('email'); setOtp(''); }}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-muted)',
                  cursor: 'pointer', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4
                }}
              >
                <ArrowLeft size={13} /> Change email address
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
