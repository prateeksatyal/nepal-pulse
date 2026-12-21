import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function GoogleMark() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const { login, loginWithGoogle, sendPasswordReset, firebaseEnabled } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isExpired = new URLSearchParams(location.search).get('expired') === 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Sign in failed. Check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle();
      if (res?.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setError('Google sign-in window was closed before completing.');
      } else {
        setError(err.response?.data?.message || err.message || 'Google sign-in failed.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email address first so we can send a reset link.');
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setInfo('Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(err.message || 'Could not send password reset email.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col justify-center antialiased selection:bg-[#0F6B68] selection:text-white p-4 sm:p-6">
      <div className="w-full max-w-[1040px] mx-auto animate-fade-rise">
        <div className="bg-white rounded-[16px] border border-[#E4E2DC] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Panel */}
          <div className="md:col-span-5 bg-[#141517] text-[#EDEDED] p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5 mb-8">
                <div className="w-8 h-8 rounded-[8px] bg-[#0F6B68] text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <span className="font-semibold text-white text-[16px] leading-none">
                  WarrantyFlow
                </span>
              </Link>

              <div className="space-y-3">
                <h1 className="text-[24px] lg:text-[28px] font-medium text-[#EDEDED] tracking-[-0.02em] leading-[1.2]">
                  Equipment coverage and receipts in one place
                </h1>
                <p className="text-[#A1A1AA] text-[14px] leading-[1.55]">
                  Track active warranties, archive purchase invoices, and log service history.
                </p>
              </div>

              <div className="mt-8 space-y-3 text-[13px] text-[#A1A1AA]">
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>30-day expiration reminders</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>Private invoice and receipt storage</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>Repair logs and maintenance costs</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-8 border-t border-white/[0.08] text-xs text-[#71717A] flex items-center justify-between">
              <span>WarrantyFlow</span>
              <span className="font-mono">
                {firebaseEnabled ? 'Firebase Auth ready' : 'Email & Firebase Auth'}
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-8 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-[380px] w-full mx-auto">
              <div className="mb-6">
                <h2 className="text-[24px] font-medium text-[#18181B] tracking-[-0.015em]">
                  Sign in
                </h2>
                <p className="mt-1 text-[14px] text-[#71717A]">
                  Access your warranty ledger
                </p>
              </div>

              {isExpired && (
                <div className="mb-4 p-3 bg-[#FEF7E0] border border-[#A16207]/20 rounded-[8px] flex items-center gap-2.5 text-[13px] text-[#A16207]">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>Your session expired. Sign in again to continue.</span>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 bg-[#FDECEC] border border-[#B91C1C]/20 rounded-[8px] flex items-center gap-2.5 text-[13px] text-[#B91C1C]">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              {info && (
                <div className="mb-4 p-3 bg-[#ECF7EF] border border-[#15803D]/20 rounded-[8px] flex items-center gap-2.5 text-[13px] text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>{info}</span>
                </div>
              )}

              {/* Firebase Google Sign-In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading}
                className="w-full h-10 px-4 rounded-[8px] border border-[#E4E2DC] bg-white hover:bg-[#F7F6F2] text-[14px] font-medium text-[#18181B] transition-colors duration-150 flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <GoogleMark />
                <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E4E2DC]" />
                <span className="text-xs text-[#71717A]">or with email</span>
                <div className="h-px flex-1 bg-[#E4E2DC]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                      <Mail className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full h-10 pl-9 pr-3 bg-white text-[14px] text-[#18181B] placeholder-[#A1A1AA] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] transition-colors duration-150"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[13px] font-medium text-[#18181B]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      disabled={resetLoading}
                      className="text-xs text-[#52525B] hover:text-[#0F6B68] transition-colors duration-150"
                    >
                      {resetLoading ? 'Sending...' : 'Forgot password'}
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                      <Lock className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full h-10 pl-9 pr-3 bg-white text-[14px] text-[#18181B] placeholder-[#A1A1AA] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] transition-colors duration-150"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full h-10 px-4 text-[14px] font-medium rounded-[8px] text-white bg-[#0F6B68] hover:bg-[#0B5552] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/30 transition-colors duration-150 disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
                >
                  {loading ? (
                    'Signing in...'
                  ) : (
                    <>
                      <span>Sign in</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E4E2DC] text-center">
                <p className="text-[13px] text-[#71717A]">
                  New to WarrantyFlow?{' '}
                  <Link to="/register" className="font-medium text-[#0F6B68] hover:underline">
                    Create account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
