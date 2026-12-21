import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  LogOut,
  Menu,
  Shield,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout, isAdmin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isInAdmin = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-[#E4E2DC] sticky top-0 z-30">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden w-9 h-9 flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-[#EFECE6] rounded-[8px] transition-colors duration-150"
            aria-label="Toggle navigation"
          >
            <Menu className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#0F6B68] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="font-semibold text-[#18181B] text-[16px] leading-none">
              WarrantyFlow
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <div className="flex items-center p-1 bg-[#F4F3EE] rounded-[8px] border border-[#E4E2DC] text-xs">
              <Link
                to="/admin"
                className={`px-2.5 h-7 rounded-[6px] font-medium transition-colors duration-150 flex items-center gap-1.5 ${
                  isInAdmin
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.5} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
              <Link
                to="/dashboard"
                className={`px-2.5 h-7 rounded-[6px] font-medium transition-colors duration-150 flex items-center gap-1.5 ${
                  !isInAdmin
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.5} />
                <span className="hidden sm:inline">User</span>
              </Link>
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 h-9 px-2.5 rounded-[8px] border border-[#E4E2DC] hover:bg-[#F7F6F2] transition-colors duration-150 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20"
            >
              <div className="w-6 h-6 rounded-[6px] bg-[#EAF5F4] text-[#0F6B68] font-medium text-xs flex items-center justify-center">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden md:block text-[13px] font-medium text-[#18181B] truncate max-w-[136px]">
                {user?.name || 'User'}
              </span>
              <ChevronDown className="w-4 h-4 text-[#71717A] hidden sm:block" strokeWidth={1.5} />
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-[12px] shadow-md border border-[#E4E2DC] py-2 z-50 divide-y divide-[#E4E2DC]">
                  <div className="px-4 py-2">
                    <p className="text-[13px] font-medium text-[#18181B] truncate">{user?.name}</p>
                    <p className="text-xs text-[#71717A] truncate mt-0.5">{user?.email}</p>
                    <p className="mt-1.5 text-xs font-mono text-[#71717A]">
                      {user?.role === 'admin' ? 'Administrator' : 'Standard account'}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F6F2] transition-colors duration-150"
                    >
                      <User className="w-4 h-4 text-[#71717A]" strokeWidth={1.5} />
                      Account settings
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#52525B] hover:text-[#18181B] hover:bg-[#F7F6F2] transition-colors duration-150"
                      >
                        <Shield className="w-4 h-4 text-[#71717A]" strokeWidth={1.5} />
                        Admin console
                      </Link>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-[#B91C1C] hover:bg-[#FDECEC] transition-colors duration-150 text-left"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
