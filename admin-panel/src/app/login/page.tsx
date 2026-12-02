'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Droplets,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Building2,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

type PortalRole = 'admin' | 'dealer' | 'customer';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<PortalRole>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setEmail('admin@aquapure.com');
    setPassword('admin123');
    setSubmitting(true);
    try {
      await login('admin@aquapure.com', 'admin123');
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F4EF] p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E6E2DA] overflow-hidden">
        {/* Midnight Navy Header */}
        <div className="bg-[#0A192F] px-8 py-8 text-[#FAF9F6]">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 bg-[#FAF9F6] rounded-xl">
              <Droplets className="w-5 h-5 text-[#0A192F]" />
            </div>
            <span className="text-lg font-extrabold tracking-[0.18em]">AQUAPURE</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Operations Portal</h1>
          <p className="text-sm text-slate-300 mt-1">
            Real-time order management, wholesale dealers & catalog control.
          </p>
        </div>

        <div className="p-8">
          {/* Role Radio Selector */}
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2.5">
              Select Portal Role
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'admin' as PortalRole, label: 'Admin', icon: ShieldCheck },
                { id: 'dealer' as PortalRole, label: 'Dealer', icon: Building2 },
                { id: 'customer' as PortalRole, label: 'Customer', icon: User },
              ].map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-[#0A192F] border-[#0A192F] text-[#FAF9F6]'
                        : 'bg-[#FAF8F5] border-[#E2DDD3] text-[#0A192F] hover:border-[#0A192F]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1.5">
                      <Icon className="w-4 h-4" />
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-[#FAF9F6]' : 'border-slate-400'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FAF9F6]" />}
                      </span>
                    </div>
                    <span className="text-xs font-bold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {role !== 'admin' && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E2DDD3] text-xs text-[#0A192F]">
              {role === 'dealer'
                ? 'Dealer wholesale orders & bulk matrix are available in the AquaPure App (localhost:8081). Admin operations continue below.'
                : 'Customer storefront & bag are available in the AquaPure App (localhost:8081). Admin operations continue below.'}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl mb-5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-bold text-[#0A192F] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aquapure.com"
                required
                autoComplete="email"
                className="w-full px-4 py-3 text-sm border border-[#E2DDD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F] transition-colors bg-[#FAF8F5] placeholder-slate-400 text-[#0A192F]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-bold text-[#0A192F] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-10 text-sm border border-[#E2DDD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F] transition-colors bg-[#FAF8F5] placeholder-slate-400 text-[#0A192F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-[#0A192F] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full py-3 px-4 bg-[#0A192F] text-[#FAF9F6] text-sm font-bold rounded-xl hover:bg-[#102A43] focus:outline-none disabled:opacity-60 transition-all duration-150 mt-2"
            >
              {submitting ? 'Signing in…' : 'Sign In to Admin Panel'}
            </button>
          </form>

          {/* Quick Demo Access Button */}
          <div className="mt-5 pt-4 border-t border-[#EFECE6]">
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#FAF8F5] text-[#0A192F] border border-[#E2DDD3] text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#F3EFE6] transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#0A192F]" />
              1-Click Demo Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
