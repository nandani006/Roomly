import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  UserCheck,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig } from '../routes/roleConfig';
import { DEMO_USERS } from '../data/users';

export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithDemoAccount } = useAuth();

  const [email, setEmail] = useState('warden@roomly.com');
  const [password, setPassword] = useState('warden123');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only Warden and Student options are shown
  const visibleDemoUsers = DEMO_USERS.filter(
    (u) => u.role === 'warden' || u.role === 'student'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const result = login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      const targetDashboard = getRoleConfig(result.user.role).dashboardPath;
      navigate(targetDashboard, { replace: true });
    } else {
      setErrorMessage(result.error || 'Invalid email or password.');
    }
  };

  const handleInstantDemoLogin = (roleKey) => {
    const result = loginWithDemoAccount(roleKey);
    if (result.success) {
      const targetDashboard = getRoleConfig(result.user.role).dashboardPath;
      navigate(targetDashboard, { replace: true });
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-[#FFFDFA] text-[#51433E] p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5F1] border border-[#EADBD3] text-[#8D5961] mb-1">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 21V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V21" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
              <path d="M8 21V13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13V21" stroke="#8D5961" strokeWidth="1.8"/>
              <path d="M2 21H22" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
            <span className="text-xs font-bold tracking-wider uppercase">Roomly</span>
          </div>

          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Welcome back
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] font-sans">
            Sign in to access your hostel portal.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-5">
          {/* Error Alert */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-[#F1DDDD] border border-[#EADBD3] flex items-start gap-2.5 text-xs text-[#9A5D64]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Authentication Failed</p>
                <p className="text-[11px] mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Email Field */}
            <div>
              <label className="block font-semibold text-[#443631] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-2.5 text-[#8B7D76]" />
                <input
                  type="email"
                  required
                  placeholder="warden@roomly.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-semibold text-[#443631]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => alert("For evaluation, use the Warden or Student credentials below.")}
                  className="text-[11px] font-medium text-[#8D5961] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-2.5 text-[#8B7D76]" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] font-mono"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#8D5961] focus:ring-[#8D5961] border-[#EADFD8]"
              />
              <label htmlFor="rememberMe" className="text-xs text-[#756963] cursor-pointer">
                Remember me on this device
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-[11px] bg-[#8D5961] hover:bg-[#7C4D55] text-white font-semibold shadow-subtle transition-all flex items-center justify-center gap-2 text-xs"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts (Warden + Student Only) */}
          <div className="pt-4 border-t border-[#EEE4DD] space-y-2.5">
            <span className="block text-center text-[10px] font-bold uppercase tracking-wider text-[#8B7D76]">
              Evaluation Demo Accounts
            </span>

            <div className="grid grid-cols-2 gap-2.5">
              {visibleDemoUsers.map((demo) => {
                const Icon =
                  demo.role === 'warden'
                    ? UserCheck
                    : GraduationCap;

                const isCurrent = email === demo.email;

                return (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => handleInstantDemoLogin(demo.role)}
                    title={`Click to login as ${demo.name} (${demo.roleTitle})`}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isCurrent
                        ? 'border-[#8D5961] bg-[#F5EBE6]'
                        : 'border-[#EEE4DD] bg-[#FAF5F1] hover:bg-[#F5EBE6]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon className="w-3.5 h-3.5 text-[#8D5961]" />
                      <span className="text-[10px] font-bold text-[#8D5961] uppercase tracking-wide">
                        {demo.role}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#443631] truncate">
                      {demo.name}
                    </p>
                    <p className="text-[10px] text-[#8B7D76] font-mono truncate">
                      {demo.email}
                    </p>
                  </button>
                );
              })}
            </div>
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
