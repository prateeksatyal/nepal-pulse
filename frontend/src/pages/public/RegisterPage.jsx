import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, AlertCircle, ArrowRight, Check } from 'lucide-react';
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

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { register, loginWithGoogle, firebaseEnabled } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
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
                  Keep track of every equipment warranty
                </h1>
                <p className="text-[#A1A1AA] text-[14px] leading-[1.55]">
                  Catalog hardware, archive purchase receipts, and get notified before coverage expires.
                </p>
              </div>

              <div className="mt-8 space-y-3 text-[13px] text-[#A1A1AA]">
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>Structured equipment inventory</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>Purchase invoice and receipt storage</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#499D97] flex-shrink-0" strokeWidth={1.75} />
                  <span>Automated 30-day warranty countdowns</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-8 border-t border-white/[0.08] text-xs text-[#71717A] flex items-center justify-between">
              <span>WarrantyFlow</span>
              <span className="font-mono">
                {firebaseEnabled ? 'Firebase Auth ready' : 'Account setup'}
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-8 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-[380px] w-full mx-auto">
              <div className="mb-6">
                <h2 className="text-[24px] font-medium text-[#18181B] tracking-[-0.015em]">
                  Create account
                </h2>
                <p className="mt-1 text-[14px] text-[#71717A]">
                  Set up your personal equipment ledger
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-[#FDECEC] border border-[#B91C1C]/20 rounded-[8px] flex items-center gap-2.5 text-[13px] text-[#B91C1C]">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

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

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                      <User className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Johnson"
                      className="w-full h-10 pl-9 pr-3 bg-white text-[14px] text-[#18181B] placeholder-[#A1A1AA] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] transition-colors duration-150"
                    />
                  </div>
                </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                        <Lock className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-10 pl-9 pr-3 bg-white text-[14px] text-[#18181B] placeholder-[#A1A1AA] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] transition-colors duration-150"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                      Confirm password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                        <Lock className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full h-10 pl-9 pr-3 bg-white text-[14px] text-[#18181B] placeholder-[#A1A1AA] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] transition-colors duration-150"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full h-10 px-4 text-[14px] font-medium rounded-[8px] text-white bg-[#0F6B68] hover:bg-[#0B5552] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/30 transition-colors duration-150 disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs mt-1"
                >
                  {loading ? (
                    'Creating account...'
                  ) : (
                    <>
                      <span>Create account</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E4E2DC] text-center">
                <p className="text-[13px] text-[#71717A]">
                  Already have an account?{' '}
                  <Link to="/login" className="font-medium text-[#0F6B68] hover:underline">
                    Sign in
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
