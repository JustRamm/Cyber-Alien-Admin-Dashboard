import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import '../styles/PlatformLogin.css';

export const SignUp = () => {
  const navigate = useNavigate();
  const { signUpWithProfile, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accountRole, setAccountRole] = useState('DEVELOPER');
  const [roleTitle, setRoleTitle] = useState('Full-Stack & WordPress Developer');
  const [roleCategory, setRoleCategory] = useState('Software & Automation');
  const [node, setNode] = useState('KOCHI HQ');
  const [skills, setSkills] = useState('Web Design, WordPress, Automation');
  const [avatar, setAvatar] = useState('');
  const [avatarBlob, setAvatarBlob] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setAvatar(canvas.toDataURL('image/jpeg', 0.85));
        canvas.toBlob((blob) => {
          if (blob) setAvatarBlob(blob);
        }, 'image/jpeg', 0.85);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSignUp = async (e) => {
    if (e) e.preventDefault();

    if (!fullName.trim() || !email.trim() || password.length < 6) {
      showToast('Enter your full name, email, and a password (min. 6 characters).', 'error');
      return;
    }

    setSubmitting(true);
    const { data, error } = await signUpWithProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      accountRole,
      roleTitle: roleTitle.trim() || 'Studio Specialist',
      roleCategory,
      node,
      hub: node === 'REMOTE KERALA' ? 'Remote Node' : 'Cyber Aliens HQ, Kochi',
      skills,
      avatar: avatar.startsWith('data:') ? '' : avatar.trim(),
      avatarBlob
    });
    setSubmitting(false);

    if (!error) {
      if (data?.session) {
        navigate(accountRole === 'ADMIN' ? '/admin/mission-control' : '/portal/home');
      } else {
        navigate('/login');
      }
    }
  };

  return (
    <div className="login-page-root">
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
          <span>KOCHI HQ // REGISTRATION</span>
        </div>
      </header>

      <main className="login-dual-grid">
        <section className="hero-dark-card" aria-label="Studio Onboarding Overview">
          <div className="hero-card-atmosphere"></div>

          <div className="hero-card-top-row">
            <div className="hero-platform-pill">
              <span className="top-node-dot" style={{ width: 6, height: 6 }}></span>
              <span>CYBER ALIENS // ONBOARDING</span>
            </div>
            <span className="hero-est-tag">• 42SOULS ENTERPRISES</span>
          </div>

          <div className="hero-content-block">
            <div className="hero-protocol-tag">PROFILE PROVISIONING</div>
            <h1 className="hero-main-headline">
              Join the<br />
              studio<br />
              cadence.
            </h1>
            <p className="hero-sub-copy">
              Creating an account automatically sets up your Cyber Aliens studio profile, role permissions, attendance tracking, and project workspace.
            </p>
          </div>

          <div className="hero-card-bottom-row">
            <div className="hero-session-pill">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>lock</span>
              <span>IN-KOCHI-CA01 // AUTO-PROFILE TRIGGER</span>
            </div>
            <span className="hero-sys-id">CYBER ALIENS HQ</span>
          </div>
        </section>

        <section className="auth-white-card" aria-label="Operative Registration">
          <div>
            <div className="auth-card-top-row">
              <div className="auth-header-pill">
                <span>CREATE ACCOUNT &amp; PROFILE</span>
              </div>
              <div className="auth-secured-indicator">
                <span className="top-node-dot" style={{ width: 6, height: 6 }}></span>
                <span>SECURED</span>
              </div>
            </div>

            <div className="auth-title-block">
              <h2 className="auth-main-title">
                Create<br />account
              </h2>
              <p className="auth-subhead">
                Set up your login credentials and studio profile details.
              </p>
            </div>

            <form onSubmit={handleSignUp} className="auth-form-wrap">
              {/* Profile Photo Upload + Preview */}
              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-avatar-file" className="auth-field-label">Profile Photo</label>
                  <span className="auth-label-right">OPTIONAL • UPLOAD OR URL</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      overflow: 'hidden',
                      background: '#F2F0EA',
                      border: '2px solid #E8E6DF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {avatar ? (
                      <img src={avatar} alt="Profile preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#888' }}>account_circle</span>
                    )}
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="auth-pill-input-box" style={{ padding: '6px 12px' }}>
                      <span className="material-symbols-outlined input-icon-glyph">link</span>
                      <input
                        type="url"
                        className="auth-text-field"
                        value={avatar.startsWith('data:') ? '' : avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        placeholder="Paste image URL or upload file →"
                      />
                      <label
                        htmlFor="signup-avatar-file"
                        style={{
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#B90538',
                          whiteSpace: 'nowrap',
                          padding: '4px 8px',
                          borderRadius: '999px',
                          background: 'rgba(185, 5, 56, 0.08)'
                        }}
                      >
                        Upload
                      </label>
                      <input
                        id="signup-avatar-file"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileChange}
                        style={{ display: 'none' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-name-input" className="auth-field-label">Full Name</label>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">person</span>
                  <input
                    id="signup-name-input"
                    type="text"
                    className="auth-text-field"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="e.g. Devika Menon"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-email-input" className="auth-field-label">Work Email</label>
                </div>
                <div className="auth-pill-input-box">
                  <span className="input-icon-glyph">@</span>
                  <input
                    id="signup-email-input"
                    type="email"
                    className="auth-text-field"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@cyberaliens.in"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-role-select" className="auth-field-label">Account Role</label>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">badge</span>
                  <select
                    id="signup-role-select"
                    className="auth-text-field auth-select-field"
                    value={accountRole}
                    onChange={(e) => setAccountRole(e.target.value)}
                    style={{ cursor: 'pointer', background: 'transparent' }}
                  >
                    <option value="DEVELOPER">Developer / Automation Specialist</option>
                    <option value="DESIGNER">UI/UX &amp; Brand Designer</option>
                    <option value="MARKETING">Digital Marketing &amp; Content</option>
                    <option value="BD_EXEC">Business Development Executive</option>
                    <option value="ADMIN">Partner / Admin</option>
                  </select>
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-title-input" className="auth-field-label">Job Title</label>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">work</span>
                  <input
                    id="signup-title-input"
                    type="text"
                    className="auth-text-field"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    required
                    placeholder="e.g. Full-Stack & WordPress Developer"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="auth-input-group">
                  <div className="auth-label-row">
                    <label htmlFor="signup-dept-select" className="auth-field-label">Department</label>
                  </div>
                  <div className="auth-pill-input-box">
                    <select
                      id="signup-dept-select"
                      className="auth-text-field auth-select-field"
                      value={roleCategory}
                      onChange={(e) => setRoleCategory(e.target.value)}
                      style={{ cursor: 'pointer', background: 'transparent' }}
                    >
                      <option value="Software & Automation">Software &amp; Automation</option>
                      <option value="Business Development">Business Development</option>
                      <option value="Client Relations">Client Relations</option>
                      <option value="Design & Content">Design &amp; Content</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                    </select>
                  </div>
                </div>

                <div className="auth-input-group">
                  <div className="auth-label-row">
                    <label htmlFor="signup-node-select" className="auth-field-label">Work Hub</label>
                  </div>
                  <div className="auth-pill-input-box">
                    <select
                      id="signup-node-select"
                      className="auth-text-field auth-select-field"
                      value={node}
                      onChange={(e) => setNode(e.target.value)}
                      style={{ cursor: 'pointer', background: 'transparent' }}
                    >
                      <option value="KOCHI HQ">Kochi HQ</option>
                      <option value="REMOTE KERALA">Remote</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-skills-input" className="auth-field-label">Skills (comma-separated)</label>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">bolt</span>
                  <input
                    id="signup-skills-input"
                    type="text"
                    className="auth-text-field"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, WordPress, n8n, SEO"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-label-row">
                  <label htmlFor="signup-password-input" className="auth-field-label">Password</label>
                  <span className="auth-label-right">Min. 6 characters</span>
                </div>
                <div className="auth-pill-input-box">
                  <span className="material-symbols-outlined input-icon-glyph">vpn_key</span>
                  <input
                    id="signup-password-input"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-text-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    className="input-action-glyph"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit-black-pill" disabled={submitting}>
                <span className="submit-red-dot"></span>
                <span>{submitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT & PROFILE →'}</span>
              </button>
            </form>

            <div className="auth-footer-links" style={{ marginTop: 18, textAlign: 'center', fontSize: 13 }}>
              <span style={{ color: '#666' }}>Already have an account? </span>
              <Link to="/login" style={{ color: '#B90538', fontWeight: 700, textDecoration: 'none' }}>
                Sign in →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
