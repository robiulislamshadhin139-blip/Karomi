import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, Mail, X, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import {
  sendAdminPasswordReset,
  signInWithAdminEmailPassword,
} from '../lib/firebase';
import { KaromiLogo } from './KaromiLogo';
import { SiteSettings } from '../data/catalog';

interface AdminLoginModalProps {
  isOpen: boolean;
  siteSettings: SiteSettings;
  defaultEmail?: string;
  onClose: () => void;
  onSuccess: (payload: { email: string; usedPrimaryAuth: boolean }) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  siteSettings,
  defaultEmail = '',
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setEmail(defaultEmail || '');
      setPassword('');
      setShowPassword(false);
      setError(null);
      setResetMessage(null);
    }
  }, [isOpen, defaultEmail]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both admin email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    setResetMessage(null);
    try {
      const { user, usedPrimaryAuth } = await signInWithAdminEmailPassword(email, password);
      setLoading(false);
      setPassword('');
      onSuccess({ email: user.email || email.trim(), usedPrimaryAuth });
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Invalid login credentials.');
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setResetMessage(null);
    setResetLoading(true);
    try {
      await sendAdminPasswordReset(email);
      setResetMessage(`Password reset link sent to ${email.trim()}. Check your inbox/spam.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Login"
    >
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-fade-slide relative border border-[#DCE6F5]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0052CC]" />
            <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0A2259]">
              Admin Control Center Sign-In
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center space-y-2">
            <KaromiLogo
              variant="header"
              src={siteSettings.logoUrl}
              alt={siteSettings.storeName}
              className="h-9 w-auto mx-auto"
            />
            <p className="text-xs text-slate-600">
              Sign in with the Admin Gmail &amp; Password configured in Firebase Authentication.
            </p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-[11px] font-extrabold tracking-wide uppercase text-slate-500 mb-1.5"
              >
                ADMIN EMAIL (GMAIL)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#0A2259] focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-login-password"
                  className="block text-[11px] font-extrabold tracking-wide uppercase text-slate-500"
                >
                  PASSWORD
                </label>
                <button
                  type="button"
                  disabled={resetLoading}
                  onClick={() => void handleForgotPassword()}
                  className="text-xs text-[#0066FF] font-bold cursor-pointer hover:underline disabled:opacity-60"
                >
                  {resetLoading ? 'Sending...' : 'Forgot Password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-[#EEF3FA] text-sm font-medium text-[#0A2259] focus:outline-none focus:bg-white focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {resetMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{resetMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-display font-bold text-sm shadow-md transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>
              {loading ? 'Verifying with Firebase...' : 'Sign In with Email & Password'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
