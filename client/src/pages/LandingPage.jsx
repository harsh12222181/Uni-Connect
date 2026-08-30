import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Logo from '../components/Logo';
import './LandingPage.css';

const features = [
  {
    icon: '🤝',
    title: 'Smart Matching',
    desc: 'NLP-powered CV analysis connects you with students and mentors who share your exact skill set.',
  },
  {
    icon: '📬',
    title: 'Referral Board',
    desc: 'Discover and post exclusive referrals for internships and full-time roles from fellow LPU alumni.',
  },
  {
    icon: '👤',
    title: 'Rich Profiles',
    desc: 'Showcase your skills, CV, LinkedIn, GitHub, and Instagram in one elegant profile.',
  },
  {
    icon: '🌐',
    title: 'LPU Network',
    desc: 'A gated community exclusively for @lpu.in students and alumni — quality guaranteed.',
  },
];

const stats = [
  { number: '5,000+', label: 'Students Connected' },
  { number: '1,200+', label: 'Referrals Posted' },
  { number: '92%', label: 'Match Accuracy' },
  { number: '50+', label: 'Companies' },
];

export default function LandingPage() {
  const { guestLogin } = useAuthStore();
  const navigate = useNavigate();

  const handleGuest = async () => {
    await guestLogin();
    navigate('/dashboard');
  };

  return (
    <div className="landing">
      {/* Header */}
      <header className="landing-header">
        <Link to="/" className="landing-logo">
          <Logo size="small" />
        </Link>
        <div className="landing-header-actions">
          <button onClick={handleGuest} className="btn btn-secondary btn-sm" style={{ border: 'none', background: 'transparent' }}>Try without login</button>
          <Link to="/login" className="btn btn-secondary btn-sm">Log in</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span className="hero-badge-dot"></span>
          Exclusively for LPU Students & Alumni
        </div>
        <h1 className="hero-title">
          Your Campus Network,
          <br />
          <span className="gradient-text">Supercharged by AI</span>
        </h1>
        <p className="hero-subtitle">
          UniConnect uses NLP to match you with students, mentors, and alumni who share
          your skills — so you can grow, collaborate, and land referrals faster.
        </p>
        <div className="hero-cta">
          <Link to="/register" className="btn btn-primary btn-lg">
            Get Started →
          </Link>
          <button onClick={handleGuest} className="btn btn-secondary btn-lg">
            Try without login
          </button>
        </div>

        {/* Floating skill chips */}
        <div className="hero-chips">
          {['React', 'Python', 'Machine Learning', 'Node.js', 'AWS', 'Flutter'].map((s) => (
            <span key={s} className="skill-chip float">{s}</span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="landing-stats">
        {stats.map((s) => (
          <div key={s.label} className="landing-stat">
            <div className="landing-stat-number">{s.number}</div>
            <div className="landing-stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 className="section-center-title">Everything you need to <span className="gradient-text">grow</span></h2>
        <p className="section-center-sub">From intelligent matching to exclusive referrals — all in one place.</p>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card glass-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="cta-box">
          <h2>Ready to connect with your tribe?</h2>
          <p>Join thousands of LPU students networking smarter with AI.</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create Your Profile →
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-logo">
          <Logo size="small" />
        </div>
        <p>© 2024 UniConnect · Built for LPU Community · All rights reserved</p>
      </footer>
    </div>
  );
}

