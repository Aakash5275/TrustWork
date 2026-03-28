import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  sendOTP, verifyOTP,
  signInWithGoogle,
  signInWithEmail, signUpWithEmail,
  signInAsGuest,
} from '../firebase/auth';
import { getUser, createUser } from '../firebase/firestore';
import { useAuth } from '../context/AuthContext';

// ─── Demo Credentials ──────────────────────────────────────────────────────
const DEMO = {
  worker: { email: 'demo.worker@labourlink.in', password: 'LabourLink@123', name: 'Ramesh Kumar (Demo)' },
  contractor: { email: 'demo.contractor@labourlink.in', password: 'LabourLink@123', name: 'Sharma Constructions (Demo)' },
};

// ─── Tabs ──────────────────────────────────────────────────────────────────
const AUTH_TABS = ['Email', 'Phone', 'Google'];

export default function Login() {
  const navigate = useNavigate();
  const { refreshUserDoc } = useAuth();

  const [role, setRole] = useState('worker');           // 'worker' | 'contractor'
  const [authTab, setAuthTab] = useState('Email');      // 'Email' | 'Phone' | 'Google'
  const [mode, setMode] = useState('signin');           // 'signin' | 'signup'

  // Email fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Phone fields
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStep, setOtpStep] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const clearMessages = () => { setError(''); setInfo(''); };

  // After any successful auth, check Firestore doc and redirect
  const afterAuth = async (user, isNewUser = false, guestRole = null) => {
    const r = guestRole || role;
    const existing = await getUser(user.uid).catch(() => null);
    if (!existing && (isNewUser || user.isAnonymous)) {
      await createUser(user.uid, {
        role: r,
        name: user.displayName || name || (user.isAnonymous ? `Guest ${r.charAt(0).toUpperCase() + r.slice(1)}` : 'User'),
        email: user.email || '',
        phone: user.phoneNumber || '',
        photoURL: user.photoURL || '',
        location: '',
        skills: [],
        isGuest: user.isAnonymous || false,
      });
    }
    await refreshUserDoc();
    const doc = await getUser(user.uid);
    const dest = doc?.role === 'contractor' ? '/contractor' : '/worker';
    navigate(doc ? dest : '/onboarding');
  };

  // ── Email Sign In / Up ─────────────────────────────────────────────────
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!name.trim()) { setError('Please enter your full name.'); return; }
        const user = await signUpWithEmail(email, password, name);
        await afterAuth(user, true);
      } else {
        const user = await signInWithEmail(email, password);
        await afterAuth(user);
      }
    } catch (err) {
      const msg = err.code === 'auth/user-not-found' ? 'No account found. Try signing up.'
        : err.code === 'auth/wrong-password' ? 'Incorrect password.'
        : err.code === 'auth/email-already-in-use' ? 'Email already registered. Try signing in.'
        : err.code === 'auth/weak-password' ? 'Password must be at least 6 characters.'
        : err.code === 'auth/invalid-credential' ? 'Invalid email or password.'
        : err.message || 'Authentication failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Demo Login ─────────────────────────────────────────────────────────
  const handleDemoLogin = async (demoRole) => {
    clearMessages();
    setLoading(true);
    const d = DEMO[demoRole];
    try {
      let user;
      try {
        user = await signInWithEmail(d.email, d.password);
      } catch {
        user = await signUpWithEmail(d.email, d.password, d.name);
        await createUser(user.uid, {
          role: demoRole,
          name: d.name,
          email: d.email,
          phone: '',
          photoURL: '',
          location: 'Mumbai, Maharashtra',
          skills: demoRole === 'worker' ? ['Masonry', 'Plastering', 'Concrete Work'] : [],
          isGuest: false,
          trustScore: demoRole === 'worker' ? 72 : 0,
          avgRating: demoRole === 'worker' ? 4.3 : 0,
          jobsCompleted: demoRole === 'worker' ? 8 : 0,
          badges: demoRole === 'worker' ? ['Verified Worker', 'Top Rated'] : [],
        });
      }
      await afterAuth(user, false, demoRole);
    } catch (err) {
      setError('Demo login failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Guest Mode ─────────────────────────────────────────────────────────
  const handleGuestLogin = async (guestRole) => {
    clearMessages();
    setLoading(true);
    try {
      const user = await signInAsGuest();
      await afterAuth(user, true, guestRole);
    } catch (err) {
      setError(err.message || 'Guest login failed.');
    } finally {
      setLoading(false);
    }
  };

  // ── Phone OTP ─────────────────────────────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      await sendOTP(`+91${phone.replace(/\D/g, '')}`);
      setOtpStep(true);
      setInfo('OTP sent! Check your phone.');
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      const user = await verifyOTP(otp);
      await afterAuth(user, true);
    } catch {
      setError('Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Google ─────────────────────────────────────────────────────────────
  const handleGoogle = async () => {
    clearMessages();
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      await afterAuth(user, true);
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  // ── Auto-fill demo ─────────────────────────────────────────────────────
  const fillDemo = (r) => {
    setEmail(DEMO[r].email);
    setPassword(DEMO[r].password);
    setName(DEMO[r].name);
    setAuthTab('Email');
    setMode('signin');
    setInfo(`Demo credentials filled for ${r}. Click Sign In.`);
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 py-8">
      {/* Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent/6 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex font-heading font-bold text-3xl text-text-primary">
            Labour<span className="text-accent">Link</span>
          </Link>
          <p className="text-text-muted font-body text-sm mt-1">India's #1 Construction Labour Platform</p>
        </div>

        {/* ── Role Selector ── */}
        <div className="flex gap-3 mb-4">
          {['worker', 'contractor'].map(r => (
            <button
              key={r}
              id={`role-${r}`}
              onClick={() => { setRole(r); clearMessages(); }}
              className={`flex-1 py-3 rounded-2xl font-heading font-bold text-sm transition-all duration-200 border-2 ${
                role === r
                  ? r === 'worker'
                    ? 'bg-accent text-white border-accent shadow-accent'
                    : 'bg-trust text-white border-trust shadow-trust'
                  : 'bg-card border-card-border text-text-muted hover:border-accent/50'
              }`}
            >
              {r === 'worker' ? '🔨 Worker' : '🏗️ Contractor'}
            </button>
          ))}
        </div>

        {/* ── Quick Actions: Demo + Guest ── */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            id={`demo-${role}`}
            onClick={() => handleDemoLogin(role)}
            disabled={loading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-warning/10 border border-warning/40 text-warning text-sm font-heading font-semibold hover:bg-warning/20 transition-all"
          >
            🎭 Demo {role === 'worker' ? 'Worker' : 'Contractor'}
          </button>
          <button
            id={`guest-${role}`}
            onClick={() => handleGuestLogin(role)}
            disabled={loading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-card border border-card-border text-text-muted text-sm font-heading font-semibold hover:border-accent/40 hover:text-text-primary transition-all"
          >
            👤 Guest Mode
          </button>
        </div>

        {/* ── Demo credential hint ── */}
        <div
          className="mb-4 p-3 rounded-xl bg-dark-2 border border-card-border cursor-pointer hover:border-warning/40 transition-all group"
          onClick={() => fillDemo(role)}
          title="Click to auto-fill demo credentials"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted font-heading font-semibold">📋 DEMO CREDENTIALS</span>
            <span className="text-xs text-warning font-heading group-hover:underline">Click to auto-fill →</span>
          </div>
          <div className="font-mono text-xs text-text-muted space-y-0.5">
            <div>📧 <span className="text-text-primary">{DEMO[role].email}</span></div>
            <div>🔑 <span className="text-text-primary">{DEMO[role].password}</span></div>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-card-border" />
          <span className="text-text-muted text-xs font-body">or sign in with</span>
          <div className="flex-1 h-px bg-card-border" />
        </div>

        {/* ── Auth Method Tabs ── */}
        <div className="flex bg-dark-2 rounded-xl p-1 mb-4 border border-card-border">
          {AUTH_TABS.filter(t => t !== 'Google' || role === 'contractor').concat(
            role === 'worker' ? [] : []
          ).map(tab =>
            (tab === 'Phone' && role === 'contractor') ? null : (
              <button
                key={tab}
                id={`tab-${tab.toLowerCase()}`}
                onClick={() => { setAuthTab(tab); clearMessages(); setOtpStep(false); }}
                className={`flex-1 py-2 rounded-lg text-xs font-heading font-semibold transition-all duration-150 ${
                  authTab === tab ? 'bg-card text-text-primary shadow-card' : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {tab === 'Email' ? '📧 Email' : tab === 'Phone' ? '📱 Phone' : '🔵 Google'}
              </button>
            )
          )}
        </div>

        {/* ── Messages ── */}
        {error && (
          <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 mb-3 text-danger text-sm font-body flex items-start gap-2">
            <span>❌</span> {error}
          </div>
        )}
        {info && (
          <div className="bg-success/10 border border-success/30 rounded-xl px-4 py-3 mb-3 text-success text-sm font-body flex items-start gap-2">
            <span>ℹ️</span> {info}
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* EMAIL FORM */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {authTab === 'Email' && (
          <div className="card">
            {/* Sign In / Sign Up toggle */}
            <div className="flex bg-dark-2 rounded-xl p-1 mb-5">
              <button
                id="email-signin-tab"
                onClick={() => { setMode('signin'); clearMessages(); }}
                className={`flex-1 py-2 rounded-lg text-sm font-heading font-semibold transition-all ${
                  mode === 'signin' ? 'bg-card text-text-primary' : 'text-text-muted'
                }`}
              >
                Sign In
              </button>
              <button
                id="email-signup-tab"
                onClick={() => { setMode('signup'); clearMessages(); }}
                className={`flex-1 py-2 rounded-lg text-sm font-heading font-semibold transition-all ${
                  mode === 'signup' ? 'bg-card text-text-primary' : 'text-text-muted'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              {mode === 'signup' && (
                <div>
                  <label className="label">Full Name *</label>
                  <input
                    id="email-name"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder={role === 'worker' ? 'Ramesh Kumar' : 'Sharma Constructions'}
                    className="input-field"
                    required
                  />
                </div>
              )}
              <div>
                <label className="label">Email Address *</label>
                <input
                  id="email-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Password *</label>
                <div className="relative">
                  <input
                    id="password-input"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Min. 6 characters' : '••••••••'}
                    className="input-field pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary text-sm"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button
                id="email-submit-btn"
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-2"
              >
                {loading
                  ? '⏳ Please wait...'
                  : mode === 'signup'
                    ? `🚀 Create ${role === 'worker' ? 'Worker' : 'Contractor'} Account`
                    : '🔐 Sign In'}
              </button>
            </form>
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* PHONE OTP (workers only) */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {authTab === 'Phone' && role === 'worker' && (
          <div className="card">
            {!otpStep ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="label">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="input-field w-16 text-center text-text-muted flex-shrink-0 text-sm">+91</div>
                    <input
                      id="phone-input"
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="input-field"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>
                <div id="recaptcha-container" />
                <button id="send-otp-btn" type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? '⏳ Sending...' : '📱 Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="label">OTP sent to +91 {phone}</label>
                  <input
                    id="otp-input"
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    placeholder="6-digit OTP"
                    className="input-field tracking-widest text-center text-2xl font-mono"
                    maxLength={6}
                    required
                  />
                </div>
                <button id="verify-otp-btn" type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? '⏳ Verifying...' : '✅ Verify & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => { setOtpStep(false); setOtp(''); clearMessages(); }}
                  className="text-text-muted text-sm font-body w-full text-center hover:text-accent transition-colors"
                >
                  ← Change number
                </button>
              </form>
            )}
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* GOOGLE */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {authTab === 'Google' && (
          <div className="card">
            <p className="text-text-muted font-body text-sm text-center mb-4">
              {role === 'contractor'
                ? 'Sign in with your Google business account.'
                : 'Sign in with your Google account.'}
            </p>
            <button
              id="google-signin-btn"
              onClick={handleGoogle}
              disabled={loading}
              className="btn-ghost w-full gap-3"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        )}

        {/* ── Guest mode disclaimer ── */}
        <p className="text-center text-text-muted text-xs font-body mt-4 leading-relaxed">
          👤 <strong className="text-text-primary">Guest mode</strong> lets you explore the app without registering.
          Your data won't be saved permanently.
        </p>
      </div>
    </div>
  );
}
