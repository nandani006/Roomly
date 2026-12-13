import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  UserCheck,
  GraduationCap,
  Info,
  CheckCircle2,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig } from '../routes/roleConfig';
import { EVALUATION_CREDENTIALS_HINT, validateEmailFormat } from '../data/users';

export const Login = ({ initialRole = 'student' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, authNotice, clearAuthNotice, login } = useAuth();

  const [activeTab, setActiveTab] = useState(initialRole === 'warden' ? 'warden' : 'student');
  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [signupBanner, setSignupBanner] = useState(location.state?.signupSuccess || '');
  const [showDemoHelp, setShowDemoHelp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync tab if navigated directly between /login and /warden-login
  useEffect(() => {
    setActiveTab(initialRole === 'warden' ? 'warden' : 'student');
  }, [initialRole]);

  // Redirect already-authenticated users to their respective dashboards
  useEffect(() => {
    if (isAuthenticated && user?.role) {
      const targetDashboard = getRoleConfig(user.role).dashboardPath;
      navigate(targetDashboard, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setErrorMessage('');
    setSignupBanner('');
    setPassword('');
    clearAuthNotice();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage('');
    setSignupBanner('');
    clearAuthNotice();

    if (!email.trim()) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }
    if (!validateEmailFormat(email)) {
      setErrorMessage('Please enter a valid email address format.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);
    const result = login(email, password, rememberMe, activeTab);
    setIsSubmitting(false);

    if (result.success) {
      const fromPath = location.state?.from?.pathname;
      const rolePrefix = `/${result.user.role}`;
      const targetDashboard =
        fromPath && fromPath.startsWith(rolePrefix)
          ? fromPath
          : getRoleConfig(result.user.role).dashboardPath;
      navigate(targetDashboard, { replace: true });
    } else {
      setErrorMessage(result.error || 'Invalid email or password.');
    }
  };

  const filteredHints = EVALUATION_CREDENTIALS_HINT.filter((h) => h.role === activeTab);

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-[#FFFDFA] text-[#51433E] p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5F1] border border-[#EADBD3] text-[#8D5961] mb-1">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M4 21V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V21" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
              <path d="M8 21V13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13V21" stroke="#8D5961" strokeWidth="1.8"/>
              <path d="M2 21H22" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
            <span className="text-xs font-bold tracking-wider uppercase">Roomly</span>
          </div>

          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            {activeTab === 'warden' ? 'Warden Portal Login' : 'Student Portal Login'}
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] font-sans">
            {activeTab === 'warden'
              ? 'Authorized warden credentials required to access hostel operations.'
              : 'Sign in with your registered student email and password.'}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-5">
          {/* Role Switcher Tabs (Student | Warden) */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
            <button
              type="button"
              onClick={() => handleTabSwitch('student')}
              className={`py-2 px-3 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'student'
                  ? 'bg-white text-[#8D5961] shadow-xs border border-[#EADBD3]'
                  : 'text-[#756963] hover:text-[#443631]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student Login</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabSwitch('warden')}
              className={`py-2 px-3 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'warden'
                  ? 'bg-white text-[#8D5961] shadow-xs border border-[#EADBD3]'
                  : 'text-[#756963] hover:text-[#443631]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Warden Login</span>
            </button>
          </div>

          {/* Signup Success Banner */}
          {signupBanner && !errorMessage && (
            <div className="p-3.5 rounded-xl bg-[#E7F1E8] border border-[#D4E6D6] flex items-start gap-2.5 text-xs text-[#58775D]" role="status">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Registration Complete</p>
                <p className="text-[11px] mt-0.5">{signupBanner}</p>
              </div>
            </div>
          )}

          {/* Expired / Cleared Session Notice */}
          {authNotice && !errorMessage && !signupBanner && (
            <div className="p-3.5 rounded-xl bg-[#F6EAD7] border border-[#EADBD3] flex items-start gap-2.5 text-xs text-[#A47745]" role="status">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Session Notice</p>
                <p className="text-[11px] mt-0.5">{authNotice}</p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-[#F1DDDD] border border-[#EADBD3] flex items-start gap-2.5 text-xs text-[#9A5D64]" role="alert">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Authentication Failed</p>
                <p className="text-[11px] mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            {/* Email Field */}
            <div>
              <label htmlFor="login-email" className="block font-semibold text-[#443631] mb-1.5">
                {activeTab === 'warden' ? 'Warden Email Address' : 'Student Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-2.5 text-[#8B7D76]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={activeTab === 'warden' ? 'warden@roomly.com' : 'Enter your registered email'}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                />
              </div>
            </div>

            {/* Password Field with Visibility Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="font-semibold text-[#443631]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowDemoHelp((prev) => !prev)}
                  className="text-[11px] font-medium text-[#8D5961] hover:underline"
                >
                  {showDemoHelp ? 'Hide demo credentials' : 'Demo credentials?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-2.5 text-[#8B7D76]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] font-mono"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-[#8B7D76] hover:text-[#443631] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {showDemoHelp && (
              <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-[11px] text-[#756963] space-y-1">
                <p className="font-semibold text-[#443631]">Evaluation Reference ({activeTab === 'warden' ? 'Warden' : 'Student'}):</p>
                {filteredHints.map((h) => (
                  <p key={h.email} className="font-mono text-[10px]">
                    {h.label}: {h.email} / {h.pass}
                  </p>
                ))}
              </div>
            )}

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-[#8D5961] focus:ring-[#8D5961] border-[#EADFD8]"
                />
                <label htmlFor="rememberMe" className="text-xs text-[#756963] cursor-pointer">
                  Keep me signed in on this device
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-[11px] bg-[#8D5961] hover:bg-[#7C4D55] text-white font-semibold shadow-subtle transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Signing In...' : `Sign In as ${activeTab === 'warden' ? 'Warden' : 'Student'}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Student Signup Call-to-Action (only for Student role) */}
          <div className="pt-4 border-t border-[#EEE4DD] space-y-2.5 text-center">
            {activeTab === 'student' ? (
              <div className="space-y-2">
                <p className="text-xs text-[#756963]">New resident at the hostel?</p>
                <Link
                  to="/signup"
                  className="w-full py-2.5 px-4 rounded-[11px] bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EADBD3] text-[#8D5961] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Student Account (Sign Up)</span>
                </Link>
              </div>
            ) : (
              <p className="text-[11px] text-[#756963] bg-[#FAF5F1] p-2.5 rounded-xl border border-[#EEE4DD]">
                Warden accounts are strictly managed by hostel administration and cannot be created through public signup.
              </p>
            )}

            <p className="text-[10px] text-[#8B7D76] leading-relaxed pt-1">
              Frontend demonstration authentication only (salted hashes; no plaintext passwords stored in browser storage).
            </p>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-[#8B7D76]">
          Roomly Hostel Living • Evaluation Build
        </p>
      </div>
    </div>
  );
};
