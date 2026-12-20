import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import '../styles/PlatformLogin.css';

export const PlatformLogin = () => {
  const navigate = useNavigate();
  const { loginWithEmail } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!identifier.trim() || !passphrase) return;
    setSubmitting(true);
    const { data, error } = await loginWithEmail(identifier.trim(), passphrase);
    setSubmitting(false);
    if (!error && data?.user) {
      navigate('/');
    }
  };

  return (
    <div className="login-page-root">
      {/* 1. Top Header Bar */}
      <header className="login-top-bar">
        <div className="brand-capsule-pill">
          <div className="brand-hex-icon" style={{ background: 'transparent', padding: 0, overflow: 'hidden' }}>
            <img src="/cyberaliens-icon.png" alt="Cyber Aliens" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          </div>
          <span className="brand-capsule-title">CYBER ALIENS</span>
          <span className="brand-version-tag">ADMIN</span>
        </div>

        <div className="top-node-status">
          <span className="top-node-dot"></span>
          <span>KOCHI HQ // 42SOULS</span>
        </div>
      </header>

      {/* 2. Main Dual-Card Split Grid */}
      <main className="login-dual-grid">
        {/* 2A. Left Card: Hero Telemetry Card */}
        <section className="hero-dark-card" aria-label="Studio Overview">
          <div className="hero-card-atmosphere"></div>

          <div className="hero-card-top-row">
            <div className="hero-platform-pill">
              <span className="top-node-dot" style={{ width: 6, height: 6 }}></span>
              <span>CYBER ALIENS // STUDIO PLATFORM</span>
            </div>
            <span className="hero-est-tag">• 42SOULS ENTERPRISES</span>
          </div>

          <div className="hero-content-block">
            <div className="hero-protocol-tag">DESIGN • AUTOMATION • SOFTWARE</div>
            <h1 className="hero-main-headline">
              Your studio,<br />
              in one<br />
              place.
            </h1>
            <p className="hero-sub-copy">
              Unified workspace for Cyber Aliens partners and specialists — attendance, client proposals, automation pipelines, and Mind Empowered impact projects.
            </p>

            <div className="hero-telemetry-row">
              <svg className="sparkline-svg" width="94" height="28" viewBox="0 0 94 28" fill="none">
                <path
                  d="M1 14 H24 L32 24 L40 4 L48 20 L55 10 L62 16 L68 14 H93"
                  stroke="#FF2D55"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="telemetry-meta" style={{ minWidth: 0, flex: 1 }}>
                <span className="telemetry-meta-label">PARTNERS</span>
                <span className="telemetry-meta-value" style={{ whiteSpace: 'normal', lineHeight: 1.3 }}>
                  Abiram T Bijoy • Sai Krishna • Fathima Asna
                </span>
              </div>
            </div>
          </div>

          <div className="hero-card-bottom-row">
            <div className="hero-session-pill">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>lock</span>
              <span>IN-KOCHI-CA01 // SUPABASE AUTH</span>
            </div>
            <span className="hero-sys-id">CYBER ALIENS HQ</span>
          </div>
        </section>

        {/* 2B. Right Card: Auth Portal Card */}
        <section className="auth-white-card" aria-label="Portal Authentication">
          <div>
            <div className="auth-card-top-row">
              <div className="auth-header-pill">
                <span>STUDIO ACCESS // PORTAL AUTH</span>
              </div>
              <div className="auth-secured-indicator">
                <span className="top-node-dot" style={{ width: 6, height: 6 }}></span>
                <span>SECURED</span>
              </div>
            </div>

            <div className="auth-title-block">
              <h2 className="auth-main-title">
                Welcome<br />back
              </h2>
              <p className="auth-subhead">
                Sign in with your Cyber Aliens email and password to access your workspace.
              </p>
            </div>

            <form onSubmit={handleLogin} className="auth-form-wrap">
              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="auth-email-input" className="auth-field-label">Work Email</label>
                  <span className="auth-label-right verified">✓ SUPABASE AUTH</span>
                </div>
                <div className="auth-pill-input-box">
                  <span className="input-icon-glyph">@</span>
                  <input
                    id="auth-email-input"
                    type="email"
                    className="auth-text-field"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    placeholder="name@cyberaliens.in"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="auth-password-input" className="auth-field-label">Password</label>
                  <span className="auth-label-right">Encrypted session</span>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">vpn_key</span>
                  <input
                    id="auth-password-input"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-text-field"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    required
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    className="input-action-glyph"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label="Toggle password visibility"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="auth-options-row">
                <label className="remember-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="remember-custom-check"></span>
                  <span>Remember me</span>
                </label>

                <Link to="/reset-password" className="forgot-password-link">
                  Forgot password?
                </Link>
              </div>

              <button type="submit" className="auth-submit-black-pill" disabled={submitting}>
                <span className="submit-red-dot"></span>
                <span>{submitting ? 'SIGNING IN...' : 'SIGN IN →'}</span>
              </button>
            </form>

            <div className="auth-footer-links" style={{ marginTop: 20, textAlign: 'center', fontSize: 13 }}>
              <span style={{ color: '#666' }}>New team member or partner? </span>
              <Link to="/signup" style={{ color: '#B90538', fontWeight: 700, textDecoration: 'none' }}>
                Create account &amp; profile →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
