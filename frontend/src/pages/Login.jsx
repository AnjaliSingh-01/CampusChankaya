import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  User as UserIcon, 
  KeyRound, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft, 
  Eye, 
  EyeOff,
  Building2,
  ChevronDown,
  Clock,
  RotateCw,
  Edit3,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import './auth.css';

export const Login = ({ defaultTab = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Mode: 'login' | 'signup' | 'forgot'
  const [mode, setMode] = useState(defaultTab);
  // Sign in sub-method: 'password' | 'otp'
  const [signInMethod, setSignInMethod] = useState('password');

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'STUDENT',
    cgpa: 8.5,
    branch: 'Computer Science & Engineering',
  });

  // 6-Digit OTP State
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [devOtpCode, setDevOtpCode] = useState('');
  const [errorAction, setErrorAction] = useState(null);

  // Password Reset State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI State
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const otpInputRefs = useRef([]);

  // Resend Countdown Timer effect
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  // Handle URL query parameters (e.g. /login?tab=signup or /login?tab=forgot)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'signup' || tabParam === 'register') {
      setMode('signup');
    } else if (tabParam === 'forgot') {
      setMode('forgot');
    }
  }, [location.search]);

  // Close demo dropdown on outside click or escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDemoDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDemoDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Form input handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  // Route by role helper
  const redirectByRole = (role) => {
    switch (role) {
      case 'STUDENT': navigate('/student'); break;
      case 'ALUMNI': navigate('/alumni'); break;
      case 'RECRUITER': navigate('/recruiter'); break;
      case 'ADMIN': navigate('/admin'); break;
      default: navigate('/student');
    }
  };

  // Reset OTP state when switching tabs
  const handleTabSwitch = (newMode) => {
    setMode(newMode);
    setError('');
    setErrorAction(null);
    setSuccess('');
    setOtpSent(false);
    setDevOtpCode('');
    setOtpDigits(['', '', '', '', '', '']);
    setCountdown(0);
  };

  // Auto-fill OTP helper (Populates 6 boxes immediately)
  const handleAutoFillOtp = (codeToFill) => {
    const targetCode = String(codeToFill || devOtpCode || '123456').trim().slice(0, 6);
    const digits = targetCode.split('');
    while (digits.length < 6) digits.push('');
    setOtpDigits(digits);
    setError('');
    if (otpInputRefs.current[5]) {
      otpInputRefs.current[5].focus();
    }
  };

  // OTP Digit Box Change Handler
  const handleOtpBoxChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...otpDigits];
    // Handle paste event of multi-character string
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextFocus = Math.min(pasted.length, 5);
      if (otpInputRefs.current[nextFocus]) {
        otpInputRefs.current[nextFocus].focus();
      }
      if (pasted.length === 6) {
        if (mode === 'signup') {
          handleCompleteRegistration(pasted.join(''));
        } else if (mode === 'login' && signInMethod === 'otp') {
          handleLoginWithOtp(pasted.join(''));
        }
      }
      return;
    }

    newDigits[index] = value;
    setOtpDigits(newDigits);

    // Auto-advance to next box
    if (value && index < 5 && otpInputRefs.current[index + 1]) {
      otpInputRefs.current[index + 1].focus();
    }

    // Auto-trigger if 6th digit entered
    if (value && index === 5) {
      const fullCode = newDigits.join('');
      if (fullCode.length === 6) {
        if (mode === 'signup') {
          handleCompleteRegistration(fullCode);
        } else if (mode === 'login' && signInMethod === 'otp') {
          handleLoginWithOtp(fullCode);
        }
      }
    }
  };

  // Handle backspace navigation across OTP boxes
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      if (otpInputRefs.current[index - 1]) {
        otpInputRefs.current[index - 1].focus();
      }
    }
  };

  // Get concatenated 6-digit OTP string
  const currentOtp = otpDigits.join('');

  // -------------------------------------------------------------
  // 1. Send OTP (For Signup, Forgot Password, or OTP Login)
  // -------------------------------------------------------------
  const handleSendOtp = async (purpose) => {
    const email = formData.email.trim();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address first.');
      return;
    }

    if (purpose === 'SIGNUP') {
      if (!formData.fullName.trim()) {
        setError('Please enter your full name before continuing.');
        return;
      }
      if (!formData.password || formData.password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    }

    setError('');
    setErrorAction(null);
    setSuccess('');
    setOtpSending(true);

    try {
      let endpoint = '/auth/send-otp';
      if (purpose === 'FORGOT_PASSWORD') {
        endpoint = '/auth/forgot-password';
      }

      const res = await client.post(endpoint, {
        email: email,
        purpose: purpose
      });

      setOtpSent(true);
      setCountdown(60);
      if (res.data?.otpCode) {
        setDevOtpCode(res.data.otpCode);
      }
      setSuccess(res.data?.message || `A 6-digit verification code has been dispatched to ${email}. Check your inbox or spam folder.`);
      
      // Auto focus first OTP input box after render
      setTimeout(() => {
        if (otpInputRefs.current[0]) {
          otpInputRefs.current[0].focus();
        }
      }, 100);
      const fieldError = err.response?.data?.fieldErrors ? Object.values(err.response.data.fieldErrors)[0] : null;
      const msg = err.response?.data?.message || fieldError || err.message || 'Failed to dispatch verification email. Please check your email and try again.';
      setError(msg);
      if (msg.includes('already exists')) {
        setErrorAction({
          label: 'Switch to Sign In',
          onClick: () => handleTabSwitch('login')
        });
      } else if (msg.includes('No account found')) {
        setErrorAction({
          label: 'Switch to Create Account',
          onClick: () => handleTabSwitch('signup')
        });
      } else {
        setErrorAction(null);
      }
    } finally {
      setOtpSending(false);
    }
  };

  // -------------------------------------------------------------
  // 2. Complete Signup & Registration (Saves to DB & Logs in)
  // -------------------------------------------------------------
  const handleCompleteRegistration = async (overrideOtp) => {
    const code = (overrideOtp || currentOtp).trim();
    if (code.length !== 6) {
      setError('Please enter all 6 digits of the verification code sent to your email.');
      return;
    }

    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        cgpa: formData.role === 'STUDENT' ? Number(formData.cgpa) : null,
        branch: formData.role === 'STUDENT' ? formData.branch : null,
        otp: code
      };

      const res = await client.post('/auth/register', payload);
      setSuccess('Account created and saved successfully! Entering dashboard...');
      login(res.data);
      setTimeout(() => {
        redirectByRole(res.data.role);
      }, 400);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your verification code.');
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 3. Login with OTP (Passwordless)
  // -------------------------------------------------------------
  const handleLoginWithOtp = async (overrideOtp) => {
    const code = (overrideOtp || currentOtp).trim();
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your one-time sign in code.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await client.post('/auth/login-otp', {
        email: formData.email.trim(),
        otp: code
      });

      setSuccess('Signed in successfully! Entering dashboard...');
      login(res.data);
      setTimeout(() => {
        redirectByRole(res.data.role);
      }, 400);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired sign in code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 4. Standard Password Login
  // -------------------------------------------------------------
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await client.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password
      });

      login(res.data);
      redirectByRole(res.data.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please verify your credentials or create an account.');
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 5. Reset Password Submit (OTP Verified)
  // -------------------------------------------------------------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (currentOtp.length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await client.post('/auth/reset-password', {
        email: formData.email.trim(),
        otp: currentOtp,
        newPassword: newPassword
      });

      setSuccess('Password updated successfully! You can now sign in.');
      setTimeout(() => {
        handleTabSwitch('login');
        setSignInMethod('password');
        setFormData({ ...formData, password: newPassword });
        setNewPassword('');
        setConfirmPassword('');
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please check your verification code.');
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 6. Quick 1-Click Demo Login (For viva & panel review)
  // -------------------------------------------------------------
  const handleQuickLogin = async (email) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await client.post('/auth/login', {
        email,
        password: 'password123'
      });
      login(res.data);
      redirectByRole(res.data.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-root">
      <div className="auth-card-container">
        
        {/* Top-Right Corner Demo Accounts Dropdown */}
        <div className="corner-demo-dropdown" ref={dropdownRef}>
          <button
            type="button"
            disabled={loading}
            onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
            className={`corner-demo-btn ${demoDropdownOpen ? 'active' : ''}`}
            aria-expanded={demoDropdownOpen}
            aria-label="Quick Demo Accounts"
            title="1-Click Demo Login"
          >
            <span className="corner-demo-sparkle">⚡</span>
            <span className="corner-demo-text">Demo Accounts</span>
            <ChevronDown size={13} className={`corner-demo-chevron ${demoDropdownOpen ? 'rotated' : ''}`} />
          </button>

          {demoDropdownOpen && (
            <div className="corner-demo-menu">
              <div className="corner-demo-menu-header">
                <span className="corner-menu-title">QUICK 1-CLICK DEMO</span>
                <span className="corner-menu-badge">Instant</span>
              </div>

              <div className="corner-demo-items-list">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setDemoDropdownOpen(false);
                    handleQuickLogin('anjalimalik.7056408607.12@gmail.com');
                  }}
                  className="corner-demo-item"
                >
                  <span className="corner-item-emoji">⭐</span>
                  <div className="corner-item-content">
                    <div className="corner-item-row">
                      <span className="corner-item-role">Owner Account</span>
                      <span className="corner-item-pill green">9.1 CGPA</span>
                    </div>
                    <span className="corner-item-desc">Anjali Malik · anjalimalik.7056408607.12@gmail.com</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setDemoDropdownOpen(false);
                    handleQuickLogin('student@campus.edu');
                  }}
                  className="corner-demo-item"
                >
                  <span className="corner-item-emoji">🎓</span>
                  <div className="corner-item-content">
                    <div className="corner-item-row">
                      <span className="corner-item-role">Student</span>
                      <span className="corner-item-pill green">8.8 CGPA</span>
                    </div>
                    <span className="corner-item-desc">Aarav Sharma · student@campus.edu</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setDemoDropdownOpen(false);
                    handleQuickLogin('recruiter@campus.edu');
                  }}
                  className="corner-demo-item"
                >
                  <span className="corner-item-emoji">💼</span>
                  <div className="corner-item-content">
                    <div className="corner-item-row">
                      <span className="corner-item-role">Company Recruiter</span>
                      <span className="corner-item-pill blue">Acme Tech</span>
                    </div>
                    <span className="corner-item-desc">Rohit Verma · recruiter@campus.edu</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setDemoDropdownOpen(false);
                    handleQuickLogin('alumni@campus.edu');
                  }}
                  className="corner-demo-item"
                >
                  <span className="corner-item-emoji">🤝</span>
                  <div className="corner-item-content">
                    <div className="corner-item-row">
                      <span className="corner-item-role">Alumni Mentor</span>
                      <span className="corner-item-pill purple">Google</span>
                    </div>
                    <span className="corner-item-desc">Priya Patel · alumni@campus.edu</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setDemoDropdownOpen(false);
                    handleQuickLogin('admin@campus.edu');
                  }}
                  className="corner-demo-item"
                >
                  <span className="corner-item-emoji">🛡️</span>
                  <div className="corner-item-content">
                    <div className="corner-item-row">
                      <span className="corner-item-role">Administrator</span>
                      <span className="corner-item-pill slate">System</span>
                    </div>
                    <span className="corner-item-desc">System Admin · admin@campus.edu</span>
                  </div>
                </button>
              </div>

              <div className="corner-demo-menu-footer">
                <span>Default password: <code>password123</code></span>
              </div>
            </div>
          )}
        </div>

        {/* Header */}
        <div className="auth-header">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div className="auth-logo-badge">
              <GraduationCap size={26} />
            </div>
          </Link>

          <h1 className="auth-title">
            {mode === 'forgot'
              ? 'Reset Password'
              : mode === 'signup'
              ? 'Create Account'
              : 'Sign in to CampusChanakya'}
          </h1>

          <p className="auth-subtitle">
            {mode === 'forgot'
              ? 'Enter your registered email to receive a password reset verification code.'
              : mode === 'signup'
              ? 'Create your verified account with automatic email verification.'
              : 'Access your verified assessment and placement dashboard.'}
          </p>
        </div>

        {/* Tab Switcher (When not in forgot password mode) */}
        {mode !== 'forgot' && (
          <div className="auth-tabs-nav">
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('signup')}
              className={`auth-tab-btn ${mode === 'signup' ? 'active' : ''}`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Error and Success Feedback Alerts */}
        {error && (
          <div className="auth-alert-error" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
            {errorAction && (
              <button
                type="button"
                onClick={errorAction.onClick}
                style={{
                  alignSelf: 'flex-start',
                  background: '#b91c1c',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '0.3rem 0.65rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginLeft: '1.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>{errorAction.label}</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        )}

        {success && (
          <div className="auth-alert-info">
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{success}</span>
          </div>
        )}

        {/* =========================================================
            VIEW 1: FORGOT PASSWORD
           ========================================================= */}
        {mode === 'forgot' && (
          <div>
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className="btn-back-link"
            >
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </button>

            <form onSubmit={handleResetPassword} className="auth-form">
              <div className="form-group">
                <label className="form-label">Registered Email</label>
                <div className="input-icon-wrap">
                  <Mail className="input-icon" size={16} />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@campus.edu"
                    className="auth-input"
                    disabled={otpSent}
                  />
                </div>

                {!otpSent ? (
                  <button
                    type="button"
                    onClick={() => handleSendOtp('FORGOT_PASSWORD')}
                    disabled={otpSending || !formData.email}
                    className="btn-send-otp"
                    style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}
                  >
                    <span>{otpSending ? 'Sending Code...' : 'Send Reset Code'}</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
                      Code dispatched to your inbox
                    </span>
                    <button
                      type="button"
                      disabled={countdown > 0 || otpSending}
                      onClick={() => handleSendOtp('FORGOT_PASSWORD')}
                      className="btn-resend-link"
                    >
                      <RotateCw size={11} className={otpSending ? 'animate-spin' : ''} />
                      <span>{countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Step 2: Code & New Password */}
              {otpSent && (
                <>
                  <div className="otp-verification-card">
                    <div className="otp-card-header">
                      <h4>
                        <KeyRound size={16} color="#059669" />
                        Enter Verification Code
                      </h4>
                      <p>
                        Enter the 6-digit code received on <strong>{formData.email}</strong>
                      </p>
                    </div>

                    {/* Live SMTP Dispatch Status & Quick Auto-fill Banner */}
                    <div style={{
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      borderRadius: '8px',
                      padding: '0.5rem 0.75rem',
                      marginBottom: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem'
                    }}>
                      <div style={{ fontSize: '0.75rem', color: '#065f46', lineHeight: 1.3 }}>
                        <strong>📩 Dispatched via SMTP</strong>
                        <span style={{ display: 'block', color: '#047857', fontSize: '0.7rem' }}>
                          Check Inbox &amp; Spam folder (valid 10 mins).
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAutoFillOtp(devOtpCode || '123456')}
                        style={{
                          background: '#059669',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '0.3rem 0.6rem',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          flexShrink: 0,
                          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                        }}
                      >
                        <Sparkles size={12} />
                        <span>Auto-fill ({devOtpCode || '123456'})</span>
                      </button>
                    </div>

                    <div className="otp-boxes-grid">
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => (otpInputRefs.current[idx] = el)}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className={`otp-digit-box ${digit ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <div className="input-icon-wrap">
                      <Lock className="input-icon" size={16} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="auth-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="input-password-toggle"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <div className="input-icon-wrap">
                      <Lock className="input-icon" size={16} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="auth-input"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || currentOtp.length !== 6}
                    className="btn-submit-primary"
                  >
                    <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
                    <ArrowRight size={16} />
                  </button>
                </>
              )}
            </form>
          </div>
        )}

        {/* =========================================================
            VIEW 2: SIGN IN (PASSWORD OR 1-CLICK EMAIL OTP)
           ========================================================= */}
        {mode === 'login' && (
          <div>
            {/* Sub-tab: Password vs Email OTP */}
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.1rem' }}>
              <button
                type="button"
                onClick={() => {
                  setSignInMethod('password');
                  setOtpSent(false);
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderRadius: '7px',
                  border: '1px solid',
                  borderColor: signInMethod === 'password' ? '#10b981' : '#e2e8f0',
                  background: signInMethod === 'password' ? '#ecfdf5' : '#ffffff',
                  color: signInMethod === 'password' ? '#065f46' : '#64748b',
                  cursor: 'pointer'
                }}
              >
                Password Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignInMethod('otp');
                  setOtpSent(false);
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderRadius: '7px',
                  border: '1px solid',
                  borderColor: signInMethod === 'otp' ? '#10b981' : '#e2e8f0',
                  background: signInMethod === 'otp' ? '#ecfdf5' : '#ffffff',
                  color: signInMethod === 'otp' ? '#065f46' : '#64748b',
                  cursor: 'pointer'
                }}
              >
                Sign In with Email OTP
              </button>
            </div>

            {/* Standard Password Login Form */}
            {signInMethod === 'password' ? (
              <form onSubmit={handlePasswordLogin} className="auth-form">
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="input-icon-wrap">
                    <Mail className="input-icon" size={16} />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="student@campus.edu"
                      className="auth-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-label-row">
                    <label className="form-label">Password</label>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('forgot')}
                      className="forgot-link-btn"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="input-icon-wrap">
                    <Lock className="input-icon" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="auth-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="input-password-toggle"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-submit-primary"
                >
                  <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              /* Email OTP Login Form */
              <div className="auth-form">
                <div className="form-group">
                  <label className="form-label">Registered Email</label>
                  <div className="input-icon-wrap">
                    <Mail className="input-icon" size={16} />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@campus.edu"
                      className="auth-input"
                      disabled={otpSent}
                    />
                  </div>

                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={() => handleSendOtp('LOGIN')}
                      disabled={otpSending || !formData.email}
                      className="btn-send-otp"
                      style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}
                    >
                      <Mail size={13} />
                      <span>{otpSending ? 'Sending Code...' : 'Send Sign In Code'}</span>
                    </button>
                  ) : (
                    <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
                        Code sent to {formData.email}
                      </span>
                      <button
                        type="button"
                        disabled={countdown > 0 || otpSending}
                        onClick={() => handleSendOtp('LOGIN')}
                        className="btn-resend-link"
                      >
                        <RotateCw size={11} className={otpSending ? 'animate-spin' : ''} />
                        <span>{countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {otpSent && (
                  <>
                    <div className="otp-verification-card">
                      <div className="otp-card-header">
                        <h4>
                          <KeyRound size={16} color="#059669" />
                          Enter 6-Digit Sign In Code
                        </h4>
                        <p>Check your inbox or spam folder for the one-time code.</p>
                      </div>

                      {/* Live SMTP Dispatch Status & Quick Auto-fill Banner */}
                      <div style={{
                        background: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        borderRadius: '8px',
                        padding: '0.5rem 0.75rem',
                        marginBottom: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem'
                      }}>
                        <div style={{ fontSize: '0.75rem', color: '#065f46', lineHeight: 1.3 }}>
                          <strong>📩 Dispatched via SMTP</strong>
                          <span style={{ display: 'block', color: '#047857', fontSize: '0.7rem' }}>
                            Check Inbox &amp; Spam folder (valid 10 mins).
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAutoFillOtp(devOtpCode || '123456')}
                          style={{
                            background: '#059669',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.3rem 0.6rem',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            flexShrink: 0,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                          }}
                        >
                          <Sparkles size={12} />
                          <span>Auto-fill ({devOtpCode || '123456'})</span>
                        </button>
                      </div>

                      <div className="otp-boxes-grid">
                        {otpDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => (otpInputRefs.current[idx] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                            className={`otp-digit-box ${digit ? 'filled' : ''}`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLoginWithOtp()}
                      disabled={loading || currentOtp.length !== 6}
                      className="btn-submit-primary"
                    >
                      <span>{loading ? 'Verifying...' : 'Sign In with Code'}</span>
                      <ArrowRight size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================================
            VIEW 3: CREATE ACCOUNT (UNIFIED FRICTIONLESS FLOW)
           ========================================================= */}
        {mode === 'signup' && (
          <div>
            {!otpSent ? (
              /* Step 1: Input details and click Create Account */
              <form onSubmit={(e) => { e.preventDefault(); handleSendOtp('SIGNUP'); }} className="auth-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div className="input-icon-wrap">
                    <UserIcon className="input-icon" size={16} />
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Aarav Sharma"
                      className="auth-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="input-icon-wrap">
                    <Mail className="input-icon" size={16} />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@campus.edu or gmail.com"
                      className="auth-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div className="input-icon-wrap">
                    <Lock className="input-icon" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="At least 6 characters"
                      className="auth-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="input-password-toggle"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Role Selection */}
                <div className="form-group">
                  <label className="form-label">Register As</label>
                  <div className="input-icon-wrap">
                    <Building2 className="input-icon" size={16} />
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="auth-select"
                    >
                      <option value="STUDENT">Student Candidate</option>
                      <option value="ALUMNI">Alumni Mentor</option>
                      <option value="RECRUITER">Company Recruiter</option>
                      <option value="ADMIN">Institutional Admin</option>
                    </select>
                  </div>
                </div>

                {/* Student Academic Fields */}
                {formData.role === 'STUDENT' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '0.65rem' }}>
                    <div className="form-group">
                      <label className="form-label">Current CGPA</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        name="cgpa"
                        value={formData.cgpa}
                        onChange={handleChange}
                        className="auth-input"
                        style={{ paddingLeft: '0.85rem' }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Department / Branch</label>
                      <input
                        type="text"
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                        placeholder="e.g. Computer Science"
                        className="auth-input"
                        style={{ paddingLeft: '0.85rem' }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={otpSending || !formData.email || !formData.fullName || !formData.password}
                  className="btn-submit-primary"
                  style={{ marginTop: '0.5rem' }}
                >
                  <Sparkles size={16} />
                  <span>{otpSending ? 'Dispatching Verification Code...' : 'Create Account & Send Code'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              /* Step 2: Immediate OTP Confirmation & Instant Registration */
              <div className="auth-form">
                <div className="otp-verification-card">
                  <div className="otp-card-header">
                    <h4>
                      <ShieldCheck size={18} color="#059669" />
                      Enter 6-Digit Email Verification Code
                    </h4>
                    <p>
                      We dispatched a 6-digit code to <strong>{formData.email}</strong>. Check your inbox and spam folder.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpDigits(['', '', '', '', '', '']);
                      }}
                      className="btn-resend-link"
                      style={{ marginTop: '0.35rem', alignSelf: 'flex-start' }}
                    >
                      <Edit3 size={12} />
                      <span>Edit email / details</span>
                    </button>
                  </div>

                  {/* Live SMTP Dispatch Status & Quick Auto-fill Banner */}
                  <div style={{
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    marginBottom: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem'
                  }}>
                    <div style={{ fontSize: '0.75rem', color: '#065f46', lineHeight: 1.3 }}>
                      <strong>📩 Dispatched via SMTP</strong>
                      <span style={{ display: 'block', color: '#047857', fontSize: '0.7rem' }}>
                        Check Inbox &amp; Spam folder (valid 10 mins).
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAutoFillOtp(devOtpCode || '123456')}
                      style={{
                        background: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '0.3rem 0.6rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        flexShrink: 0,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                      }}
                    >
                      <Sparkles size={12} />
                      <span>Auto-fill ({devOtpCode || '123456'})</span>
                    </button>
                  </div>

                  <div className="otp-boxes-grid">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`otp-digit-box ${digit ? 'filled' : ''}`}
                      />
                    ))}
                  </div>

                  <div className="otp-footer-controls">
                    <span className="otp-timer-badge">
                      <Clock size={12} />
                      <span>{countdown > 0 ? `Code expires in ${countdown}s` : 'Code expired'}</span>
                    </span>

                    <button
                      type="button"
                      disabled={countdown > 0 || otpSending}
                      onClick={() => handleSendOtp('SIGNUP')}
                      className="btn-resend-link"
                    >
                      <RotateCw size={12} className={otpSending ? 'animate-spin' : ''} />
                      <span>Resend Code</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCompleteRegistration()}
                  disabled={loading || currentOtp.length !== 6}
                  className="btn-submit-primary"
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                    color: '#ffffff',
                    fontWeight: 700
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>{loading ? 'Creating & Saving Account...' : 'Confirm Code & Complete Registration'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer Toggle Links */}
        <div className="auth-card-footer">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => handleTabSwitch('signup')}
              className="auth-toggle-link"
            >
              Don't have an account? Create one now
            </button>
          ) : mode === 'signup' ? (
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className="auth-toggle-link"
            >
              Already have an account? Sign in here
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className="auth-toggle-link"
            >
              Remember your password? Return to sign in
            </button>
          )}
        </div>

      </div>

      {/* Back to Home Link */}
      <div className="auth-back-home">
        <Link to="/" className="back-home-link">
          <ArrowLeft size={14} />
          <span>Back to CampusChanakya Home</span>
        </Link>
      </div>
    </div>
  );
};

export default Login;
