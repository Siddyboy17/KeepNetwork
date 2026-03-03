import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import {
  Mail, Lock, Eye, EyeOff, AlertCircle,
  Gift, ArrowLeft, CheckCircle2, Zap, Cpu, ShieldCheck, X,
} from 'lucide-react';

// ─── Translations ─────────────────────────────────────────────────────────────
const T = {
  login: 'Log In',
  register: 'Register',
  create_account: 'Create Account',
  forgot_password: 'Forgot Password?',
  reset_password: 'Reset Password',
  send_reset_link: 'Send Reset Link',
  email_address: 'Email Address',
  password: 'Password',
  confirm_password: 'Confirm Password',
  referral_code: 'Referral Code (Optional)',
  processing: 'Processing...',
  referred_by: 'Referred by:',
  earn_keep: 'Earn $KEEP While Sitting',
  terms_agreement: 'By signing up, I acknowledge that I have read and agree to the ',
  terms_of_service: 'Terms of Service',
  and: ' and ',
  privacy_policy: 'Privacy Policy',
  age_certification: ' and certify that I am 18 years of age or older.',
  login_agreement: 'By logging in, you confirm that you agree to the latest $KEEP Network ',
  welcome_back: 'Welcome back',
  login_subtitle: 'Login to continue $KEEP earning',
  join_network: 'Join the Network',
  register_subtitle: 'Start your $KEEP Earning Journey',
  forget_password: 'Forgot Password',
  forgot_subtitle: 'Enter your email to reset your password',
  what_happens: 'What happens next',
  reset_desc1: 'We will send a reset link to your registered email',
  reset_desc2: 'Click the link to create a new password',
  reset_desc3: 'The link expires in 1 day',
  reset_desc4: "Check your spam folder if you don't see it",
};

// ─── Strict email regex ───────────────────────────────────────────────────────
// Covers standard RFC-5321 addresses; rejects obvious typos like "user@", "@domain"
const EMAIL_RE = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

// ─── Humanise raw Supabase / network errors ───────────────────────────────────
function humanizeError(err) {
  const msg = (err?.message || '').toLowerCase();
  if (
    msg.includes('failed to fetch') || msg.includes('networkerror') ||
    msg.includes('network request failed') || msg.includes('err_connection_refused') ||
    msg.includes('load failed') || msg.includes('could not connect')
  ) return '⚡ Could not reach the server. Check your internet connection and try again — or use a VPN.';

  if (msg.includes('invalid login credentials') || msg.includes('invalid email or password'))
    return 'Incorrect email or password. Please try again.';

  if (msg.includes('email rate limit') || msg.includes('too many requests'))
    return 'Too many attempts. Please wait a minute and try again.';

  if (
    msg.includes('user already registered') ||
    msg.includes('already been registered') ||
    msg.includes('already registered')
  ) return 'This email is already registered. Try logging in instead.';

  if (msg.includes('email not confirmed'))
    return 'Please verify your email first. Check your inbox for the verification link.';

  if (msg.includes('password should be at least'))
    return 'Password must be at least 6 characters long.';

  return err?.message || 'Something went wrong. Please try again.';
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ALERT MODAL
// ═══════════════════════════════════════════════════════════════════════════════
const AlertModal = ({ show, type, message, onClose }) => {
  if (!show) return null;
  const ok = type === 'success';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(26, 5, 51, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1.5rem',
        animation: 'fadeOverlay .2s ease',
      }}
    >
      <style>{`
        @keyframes fadeOverlay { from{opacity:0} to{opacity:1} }
        @keyframes popModal    { from{transform:scale(.82) translateY(20px);opacity:0} to{transform:scale(1) translateY(0);opacity:1} }
        @keyframes pulseGlow   { 0%,100%{opacity:0.5} 50%{opacity:1} }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: 32,
          padding: '0 0 1.75rem',
          maxWidth: 320, width: '100%',
          textAlign: 'center',
          boxShadow: '0 32px 80px rgba(130,36,191,0.35), 0 8px 24px rgba(0,0,0,0.15)',
          animation: 'popModal .35s cubic-bezier(.34,1.56,.64,1)',
          overflow: 'hidden',
          position: 'relative',
          border: '1.5px solid rgba(168,85,247,0.15)',
        }}
      >
        {/* Purple gradient top bar */}
        <div style={{
          height: 5,
          background: 'linear-gradient(90deg, #601492, #ab46ef, #7634b4)',
        }} />

        {/* Subtle purple tint background at top */}
        <div style={{
          position: 'absolute', top: 5, left: 0, right: 0, height: 120,
          background: 'linear-gradient(180deg, rgba(243,232,255,0.6) 0%, transparent 100%)',
          pointerEvents: 'none',
        }} />

        {/* X close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16,
            background: 'rgba(130,36,191,0.08)',
            border: '1px solid rgba(130,36,191,0.15)',
            borderRadius: '50%',
            width: 32, height: 32,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
        >
          <X size={15} color="#8224bf" />
        </button>

        {/* Icon circle */}
        <div style={{
          width: 76, height: 76, borderRadius: '50%',
          background: ok
            ? 'linear-gradient(135deg, #8224bf, #d946ef)'
            : 'linear-gradient(135deg, #7c3aed, #a855f7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '1.75rem auto 1.25rem',
          boxShadow: '0 12px 30px rgba(130,36,191,0.4)',
          position: 'relative',
        }}>
          {/* Outer glow ring */}
          <div style={{
            position: 'absolute', inset: -5,
            borderRadius: '50%',
            border: '2px solid rgba(168,85,247,0.3)',
            animation: 'pulseGlow 2s ease-in-out infinite',
          }} />
          {ok
            ? <CheckCircle2 size={34} color="white" strokeWidth={2.5} />
            : <AlertCircle size={34} color="white" strokeWidth={2.5} />}
        </div>

        {/* Title */}
        <p style={{
          color: '#8224bf',
          fontWeight: 800,
          fontSize: '1rem',
          margin: '0 1.75rem 6px',
          letterSpacing: '-0.3px',
        }}>
          {ok ? 'Success!' : 'Oops!'}
        </p>

        {/* Message */}
        <p style={{
          color: '#475569',
          fontWeight: 500,
          fontSize: '0.88rem',
          lineHeight: 1.65,
          margin: '0 1.75rem 1.75rem',
          whiteSpace: 'pre-line',
        }}>
          {message}
        </p>

        {/* OK button */}
        <button
          onClick={onClose}
          style={{
            display: 'block',
            width: 'calc(100% - 3.5rem)',
            margin: '0 1.75rem',
            padding: '14px',
            borderRadius: 18,
            border: 'none',
            cursor: 'pointer',
            background: 'linear-gradient(135deg, #8224bf, #d946ef)',
            color: 'white',
            fontWeight: 800,
            fontSize: '0.95rem',
            letterSpacing: '0.2px',
            boxShadow: '0 8px 20px rgba(130,36,191,0.35)',
            transition: 'opacity 0.2s',
          }}
        >
          Got it
        </button>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function RegisterLogin() {
  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [termsAccepted, setTerms] = useState(false);
  const [isLoading, setLoading] = useState(false);

  // Inline field errors
  const [emailErr, setEmailErr] = useState('');
  const [pwdErr, setPwdErr] = useState('');
  const [confirmErr, setConfirmErr] = useState('');

  // Modal
  const [modal, setModal] = useState({ show: false, type: 'error', message: '' });
  const showModal = (type, message) => setModal({ show: true, type, message });
  const closeModal = () => setModal(m => ({ ...m, show: false }));

  // Resend cooldown (shown after successful registration)
  const [regDone, setRegDone] = useState(false);
  const [resendCooldown, setCooldown] = useState(0);
  const cooldownRef = useRef(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    cooldownRef.current = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(cooldownRef.current);
  }, [resendCooldown]);

  // ── Helpers ──────────────────────────────────────────────────────────────
  const resetFieldErrors = () => { setEmailErr(''); setPwdErr(''); setConfirmErr(''); };

  const switchView = (v) => {
    resetFieldErrors();
    setModal({ show: false, type: 'error', message: '' });
    setRegDone(false);
    setCooldown(0);
    setEmail(''); setPassword(''); setConfirmPwd('');
    setReferralCode(''); setTerms(false);
    setView(v);
  };

  // ── Client-side validation ────────────────────────────────────────────────
  const validate = () => {
    let ok = true;
    resetFieldErrors();

    if (!EMAIL_RE.test(email.trim())) {
      setEmailErr('Enter a valid email address (e.g. name@example.com).');
      ok = false;
    }

    if (view !== 'forgot') {
      if (password.length < 6) {
        setPwdErr('Password must be at least 6 characters.');
        ok = false;
      }
    }

    if (view === 'register') {
      if (password !== confirmPwd) {
        setConfirmErr('Passwords do not match.');
        ok = false;
      }
      if (!termsAccepted) {
        showModal('error', 'You must accept the Terms of Service and Privacy Policy to register.');
        ok = false;
      }
    }

    return ok;
  };

  // ── Main auth handler ─────────────────────────────────────────────────────
  const handleAuth = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    await new Promise(r => setTimeout(r, 600)); // brief UX pause

    try {
      // ── LOGIN ─────────────────────────────────────────────────────────────
      if (view === 'login') {
        const { data: { user }, error } = await supabase.auth.signInWithPassword({
          email: email.trim(), password,
        });
        if (error) throw error;
        if (!user.email_confirmed_at) {
          showModal('error', 'Please verify your email before logging in.\nCheck your inbox for the verification link.');
          await supabase.auth.signOut();
        }
        // If verified, App.js onAuthStateChange handles routing automatically

        // ── REGISTER ──────────────────────────────────────────────────────────
      } else if (view === 'register') {
        const cleanCode = referralCode.trim();
        const referralMeta = cleanCode ? { referral_code: cleanCode } : {};

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { ...referralMeta },
            emailRedirectTo: 'https://keepnetwork.app/verify',
          },
        });

        if (error) throw error;

        // ── KEY FIX ─────────────────────────────────────────────────────────
        // Supabase intentionally returns HTTP 200 + empty `identities` array
        // for already-registered emails (privacy by design — prevents email
        // enumeration). We detect it here and show the correct message.
        if (data?.user?.identities?.length === 0) {
          showModal('error', 'This email is already registered. Try logging in instead.');
          setLoading(false);
          return;
        }

        const successMsg = cleanCode
          ? `✅ Registration successful! Please check your email to verify your account before logging in.\n\n(Referred by: ${cleanCode})`
          : '✅ Registration successful! Please check your email to verify your account before logging in.';

        showModal('success', successMsg);
        setRegDone(true);
        setCooldown(60); // 60-second cooldown before resend is available

        // ── FORGOT PASSWORD ────────────────────────────────────────────────────
      } else if (view === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: 'https://keepnetwork.app/reset-password',
        });
        if (error) throw error;
        // Supabase silently ignores unknown emails for privacy — message is always generic
        showModal('success', 'If this email is registered, a password reset link has been sent.\n\nCheck your inbox (and spam folder).');
      }

    } catch (err) {
      showModal('error', humanizeError(err));
    } finally {
      setLoading(false);
    }
  };

  // ── Resend verification email ─────────────────────────────────────────────
  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: 'https://keepnetwork.app/verify' },
      });
      if (error) throw error;
      showModal('success', '📧 Verification email resent! Please check your inbox.');
      setCooldown(60);
    } catch (err) {
      showModal('error', humanizeError(err));
    } finally {
      setLoading(false);
    }
  };

  // ── Sub-components ────────────────────────────────────────────────────────
  const FieldError = ({ msg }) => msg
    ? <p style={{ color: '#fca5a5', fontSize: '0.78rem', margin: '4px 0 0 4px' }}>{msg}</p>
    : null;

  const LegalLinks = () => (
    <>
      <a href="https://keepnetwork.app/terms" target="_blank" rel="noopener noreferrer"
        style={{ color: '#fbbf24', textDecoration: 'underline' }}>{T.terms_of_service}</a>
      {T.and}
      <a href="https://keepnetwork.app/privacy" target="_blank" rel="noopener noreferrer"
        style={{ color: '#fbbf24', textDecoration: 'underline' }}>{T.privacy_policy}</a>
    </>
  );

  const isSubmitDisabled = isLoading || (view === 'register' && !termsAccepted);

  // ── Prevent zoom & selection on the auth screen ───────────────────────────
  // App.css has the global CSS rules but some WebViews apply them too late or
  // the viewport <meta> tag in index.html may be missing "user-scalable=no".
  // We enforce it here at the component level so it ALWAYS takes effect.
  useEffect(() => {
    // Force the viewport meta to disable zoom — safe to call multiple times
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no'
    );
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      className="auth-modern-wrapper"
      style={{
        // Inline fallback — works even if App.css loads late or is overridden
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
        touchAction: 'manipulation', // disables double-tap zoom
      }}
    >
      {/* ── Modal ── */}
      <AlertModal
        show={modal.show}
        type={modal.type}
        message={modal.message}
        onClose={closeModal}
      />

      <div className="auth-blob blob-1" />
      <div className="auth-blob blob-2" />

      {/* ── Logo section ── */}
      <div className="modern-logo-section">
        <div className="logo-bounce" style={{
          padding: '15px',
          background: 'linear-gradient(135deg,#8224bf,#a855f7)',
          borderRadius: '24px',
          boxShadow: '0 10px 25px rgba(130,36,191,.4)',
          marginBottom: '1rem',
          animation: 'floatLogo 3s infinite ease-in-out',
          display: 'inline-flex',
        }}>
          <img
            src="/keep-logo.png" alt="$KEEP Logo"
            style={{ width: '42px', height: '42px', objectFit: 'contain' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>
        <h1 className="app-title-modern">$KEEP <span className="dot">NETWORK</span></h1>
        <div style={{ textAlign: 'center', marginTop: '1rem', color: 'white' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '4px' }}>
            {view === 'login' ? T.welcome_back : view === 'register' ? T.join_network : T.forget_password}
          </h2>
          <p style={{ fontSize: '0.95rem', opacity: 0.9, fontWeight: '500' }}>
            {view === 'login' ? T.login_subtitle : view === 'register' ? T.register_subtitle : T.forgot_subtitle}
          </p>
        </div>
      </div>

      {/* ── Glass card ── */}
      <div className="glass-card">
        {isLoading && (
          <div className="loading-bar-container"><div className="loading-bar-fill" /></div>
        )}

        {/* Tabs / back button */}
        {view === 'forgot' ? (
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => switchView('login')}
              style={{ background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', color: 'white' }}
            >
              <ArrowLeft size={20} />
            </button>
            <h2 style={{ color: 'white', fontSize: '1.2rem', margin: 0 }}>{T.reset_password}</h2>
          </div>
        ) : (
          <div className="auth-tabs">
            <button onClick={() => switchView('login')}
              className={`tab-btn ${view === 'login' ? 'active' : ''}`}>{T.login}</button>
            <button onClick={() => switchView('register')}
              className={`tab-btn ${view === 'register' ? 'active' : ''}`}>{T.register}</button>
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleAuth} noValidate>

          {/* Email */}
          <div className="modern-input-group">
            <input
              type="email"
              className={`modern-input${emailErr ? ' input-error' : ''}`}
              value={email}
              onChange={e => { setEmail(e.target.value); setEmailErr(''); }}
              placeholder={T.email_address}
              autoComplete="email"
              required
            />
            <Mail className="modern-input-icon" size={20} />
          </div>
          <FieldError msg={emailErr} />

          {/* "What happens next" — forgot view */}
          {view === 'forgot' && (
            <div style={{
              marginTop: '1rem', padding: '1rem',
              background: 'rgba(255,255,255,.05)',
              borderRadius: '16px', border: '1px solid rgba(255,255,255,.1)',
            }}>
              <h3 style={{ color: 'white', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.8rem' }}>
                {T.what_happens}
              </h3>
              <ul style={{ color: '#cbd5e1', fontSize: '0.82rem', lineHeight: '1.6', paddingLeft: '1rem', margin: 0 }}>
                <li>{T.reset_desc1}</li>
                <li>{T.reset_desc2}</li>
                <li>{T.reset_desc3}</li>
                <li>{T.reset_desc4}</li>
              </ul>
            </div>
          )}

          {/* Password — login + register */}
          {view !== 'forgot' && (
            <>
              <div className="modern-input-group" style={{ position: 'relative', marginTop: '1rem' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`modern-input${pwdErr ? ' input-error' : ''}`}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setPwdErr(''); }}
                  placeholder={T.password}
                  autoComplete={view === 'register' ? 'new-password' : 'current-password'}
                  required
                />
                <Lock className="modern-input-icon" size={20} />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <FieldError msg={pwdErr} />

              {/* ── Confirm Password — register only ── */}
              {view === 'register' && (
                <>
                  <div className="modern-input-group" style={{ position: 'relative', marginTop: '1rem' }}>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      className={`modern-input${confirmErr ? ' input-error' : ''}`}
                      value={confirmPwd}
                      onChange={e => { setConfirmPwd(e.target.value); setConfirmErr(''); }}
                      placeholder={T.confirm_password}
                      autoComplete="new-password"
                      required
                    />
                    <ShieldCheck className="modern-input-icon" size={20} />
                    <button type="button" onClick={() => setShowConfirm(v => !v)}
                      style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {/* Live match indicator */}
                  {confirmPwd.length > 0 && (
                    <p style={{
                      fontSize: '0.78rem', margin: '4px 0 0 4px',
                      color: password === confirmPwd ? '#34d399' : '#fca5a5',
                    }}>
                      {password === confirmPwd ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </p>
                  )}
                  <FieldError msg={confirmErr} />
                </>
              )}

              {/* Forgot password link — login only */}
              {view === 'login' && (
                <div style={{ textAlign: 'right', marginTop: '12px', marginBottom: '20px' }}>
                  <button type="button" onClick={() => switchView('forgot')}
                    style={{ background: 'none', border: 'none', color: '#fbbf24', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}>
                    {T.forgot_password}
                  </button>
                </div>
              )}

              {/* Login agreement */}
              {view === 'login' && (
                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: '1.5', textAlign: 'center', margin: '1.5rem 0 1rem 0', padding: '0 10px' }}>
                  {T.login_agreement}<LegalLinks />.
                </p>
              )}
            </>
          )}

          {/* ── Register-only fields ── */}
          {view === 'register' && (
            <>
              {/* Referral code */}
              <div className="modern-input-group fade-in" style={{ marginTop: '1rem' }}>
                <input
                  type="text"
                  className="modern-input"
                  value={referralCode}
                  onChange={e => setReferralCode(e.target.value)}
                  placeholder={T.referral_code}
                />
                <Gift className="modern-input-icon" size={20} />
              </div>

              {/* Terms checkbox */}
              <div style={{
                margin: '1.5rem 0',
                display: 'flex', alignItems: 'flex-start', gap: '14px',
                background: 'rgba(255,255,255,.05)',
                padding: '14px', borderRadius: '16px',
                border: termsAccepted ? '1px solid #a855f7' : '1px solid rgba(255,255,255,.1)',
              }}>
                <button
                  type="button"
                  onClick={() => setTerms(v => !v)}
                  style={{
                    background: termsAccepted ? '#a855f7' : 'transparent',
                    border: termsAccepted ? 'none' : '2px solid #64748b',
                    width: '26px', height: '26px', borderRadius: '8px',
                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0, transition: 'all .3s ease',
                  }}
                >
                  {termsAccepted && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: '1.5', margin: 0 }}>
                  {T.terms_agreement}<LegalLinks />{T.age_certification}
                </p>
              </div>
            </>
          )}

          {/* ── Resend verification — shown after successful registration ── */}
          {regDone && (
            <div style={{
              marginTop: '1rem', textAlign: 'center',
              padding: '1rem',
              background: 'rgba(255,255,255,.05)',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,.1)',
            }}>
              <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
                Didn't receive the email?
              </p>
              <button
                onClick={handleResend}
                disabled={resendCooldown > 0 || isLoading}
                style={{
                  padding: '10px 24px',
                  background: resendCooldown > 0 ? 'rgba(255,255,255,.06)' : 'rgba(168,85,247,.25)',
                  border: '1px solid rgba(168,85,247,.4)',
                  borderRadius: '12px',
                  color: resendCooldown > 0 ? '#475569' : '#e9d5ff',
                  fontWeight: '700', fontSize: '0.88rem',
                  cursor: resendCooldown > 0 ? 'not-allowed' : 'pointer',
                  transition: 'all .2s',
                }}
              >
                {resendCooldown > 0
                  ? `⏳ Resend available in ${resendCooldown}s`
                  : '📧 Resend Verification Email'}
              </button>
            </div>
          )}
          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="modern-submit-btn"
            style={{ opacity: isSubmitDisabled ? 0.6 : 1, cursor: isSubmitDisabled ? 'not-allowed' : 'pointer' }}
          >
            {isLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <Cpu className="spinner" size={20} /> {T.processing}
              </span>
            ) : (
              view === 'login' ? T.login :
                view === 'register' ? T.create_account :
                  T.send_reset_link
            )}
            {!isLoading && (
              <Zap size={18} fill="white"
                style={{ position: 'absolute', right: '20px', top: '20px', opacity: 0.5 }} />
            )}
          </button>
        </form>


      </div>

      <p style={{ marginTop: '2rem', color: 'rgba(255,255,255,.4)', fontSize: '0.8rem' }}>
        {T.earn_keep}
      </p>
    </div>
  );
}