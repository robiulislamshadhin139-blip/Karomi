import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, X } from 'lucide-react';
import { signInWithAdminEmailPassword } from '../lib/firebase';
import { KaromiLogo } from './KaromiLogo';
import { SiteSettings } from '../data/catalog';

interface AdminLoginModalProps {
  isOpen: boolean;
  siteSettings: SiteSettings;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  siteSettings,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both admin email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithAdminEmailPassword(email, password);
      setLoading(false);
      onSuccess();
      onClose();
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Invalid login credentials.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Login"
    >
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-fade-slide relative">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0052CC]" />
            <h3 className="font-display font-extrabold text-lg text-[#0A2259]">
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
              Enter your authorized Firebase admin email and password to manage store products, orders, and settings.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#0A2259] mb-1">
                ADMIN EMAIL (GMAIL)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@karomi.com"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#0A2259]">
                  PASSWORD
                </label>
                <span className="text-xs text-[#0052CC] font-semibold cursor-pointer hover:underline">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-9 py-2 rounded-lg border border-slate-200 text-sm text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0052CC] to-[#0A2259] hover:brightness-110 text-white font-display font-bold text-sm shadow-md cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Verifying Admin...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Sign In with Email &amp; Password</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
