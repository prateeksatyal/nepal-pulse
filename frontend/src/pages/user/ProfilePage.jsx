import React, { useState } from 'react';
import {
  User,
  Lock,
  Mail,
  CheckCircle2,
  AlertCircle,
  Save,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import axiosClient from '../../api/axiosClient';
import { formatDate } from '../../utils/dateUtils';

export default function ProfilePage() {
  const { user, updateProfileData, firebaseEnabled } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    if (newPassword) {
      if (newPassword.length < 6) {
        setStatusMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
        return;
      }
      if (newPassword !== confirmPassword) {
        setStatusMessage({ type: 'error', text: 'New passwords do not match.' });
        return;
      }
      if (!currentPassword) {
        setStatusMessage({ type: 'error', text: 'Current password is required to set a new password.' });
        return;
      }
    }

    setLoading(true);
    try {
      const payload = { name };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await axiosClient.put('/auth/profile', payload);
      if (res.data.success) {
        updateProfileData({ name });
        setStatusMessage({ type: 'success', text: 'Profile details updated.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="w-full space-y-6 animate-fade-rise">
      {/* Page Header */}
      <div className="pb-5 border-b border-[#E4E2DC]">
        <h1 className="text-[28px] font-medium text-[#18181B] tracking-[-0.02em] leading-[1.15]">
          Account profile
        </h1>
        <p className="text-[14px] text-[#71717A] mt-1">
          Manage your display name, password, and connected authentication services
        </p>
      </div>

      {statusMessage.text && (
        <div
          className={`p-4 rounded-[10px] border text-[13px] font-medium flex items-center gap-2.5 ${
            statusMessage.type === 'success'
              ? 'bg-[#ECF7EF] border-[#15803D]/20 text-[#15803D]'
              : 'bg-[#FDECEC] border-[#B91C1C]/20 text-[#B91C1C]'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[12px] border border-[#E4E2DC] p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[10px] bg-[#0F6B68] text-white flex items-center justify-center font-medium text-[18px] flex-shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-medium text-[#18181B] truncate">{user?.name}</h2>
                <p className="text-xs text-[#71717A] truncate mt-0.5">{user?.email}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4E2DC] flex items-center justify-between text-xs text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Joined {formatDate(user?.created_at)}</span>
              </span>
              <span className="font-mono text-[#18181B]">
                {isAdmin ? 'Admin' : 'Standard'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[12px] border border-[#E4E2DC] p-5 space-y-3">
            <h3 className="text-[14px] font-medium text-[#18181B] pb-3 border-b border-[#E4E2DC]">
              Connected services
            </h3>

            <div className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between py-1">
                <span className="text-[#52525B]">Session auth</span>
                <span className="font-mono text-xs text-[#15803D]">Active</span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#52525B]">Firebase Google Auth</span>
                <span
                  className={`font-mono text-xs ${
                    firebaseEnabled ? 'text-[#15803D]' : 'text-[#71717A]'
                  }`}
                >
                  {firebaseEnabled ? 'Connected' : 'Configure .env'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#52525B]">Document vault</span>
                <span className="font-mono text-xs text-[#15803D]">Connected</span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#52525B]">Expiry alerts</span>
                <span className="font-mono text-xs text-[#15803D]">Enabled</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-[12px] border border-[#E4E2DC] p-6 space-y-4">
              <div className="pb-4 border-b border-[#E4E2DC]">
                <h2 className="text-[15px] font-medium text-[#18181B]">
                  Profile information
                </h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Update the name displayed across your workspace
                </p>
              </div>

              <div className="space-y-4">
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
                      className="w-full h-10 pl-9 pr-3 bg-white text-[14px] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] text-[#18181B]"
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
                      disabled
                      value={user?.email || ''}
                      className="w-full h-10 pl-9 pr-3 bg-[#F7F6F2] text-[14px] border border-[#E4E2DC] rounded-[8px] text-[#71717A] cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-[#71717A] mt-1.5">
                    Your email address is bound to this account and cannot be changed here.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[12px] border border-[#E4E2DC] p-6 space-y-4">
              <div className="pb-4 border-b border-[#E4E2DC]">
                <h2 className="text-[15px] font-medium text-[#18181B]">
                  Change password
                </h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Leave these fields blank to keep your current password
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                    Current password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                      <Lock className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      className="w-full h-10 pl-9 pr-3 bg-white text-[14px] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] text-[#18181B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                      New password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                        <Lock className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-10 pl-9 pr-3 bg-white text-[14px] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] text-[#18181B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#18181B] mb-1.5">
                      Confirm new password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#71717A]">
                        <Lock className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="w-full h-10 pl-9 pr-3 bg-white text-[14px] border border-[#E4E2DC] rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68] text-[#18181B]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 h-10 px-5 text-[14px] font-medium text-white bg-[#0F6B68] hover:bg-[#0B5552] rounded-[8px] transition-colors duration-150 disabled:opacity-50 shadow-xs"
              >
                <Save className="w-4 h-4" strokeWidth={1.5} />
                <span>{loading ? 'Saving...' : 'Save changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
