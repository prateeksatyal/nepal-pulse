import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Shield,
  Wrench,
  FileText,
  User,
  Users,
  Tags,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose, mode = 'user' }) {
  const { user } = useAuth();

  const userNavSections = [
    {
      title: 'Workspace',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Products', path: '/products', icon: Package },
        { label: 'Warranties', path: '/warranties', icon: Shield },
      ],
    },
    {
      title: 'Records and vault',
      items: [
        { label: 'Service logs', path: '/services', icon: Wrench },
        { label: 'Document vault', path: '/documents', icon: FileText },
        { label: 'Account profile', path: '/profile', icon: User },
      ],
    },
  ];

  const adminNavSections = [
    {
      title: 'Administration',
      items: [
        { label: 'System overview', path: '/admin', icon: LayoutDashboard },
        { label: 'Users', path: '/admin/users', icon: Users },
        { label: 'Categories', path: '/admin/categories', icon: Tags },
      ],
    },
    {
      title: 'All records',
      items: [
        { label: 'Products', path: '/admin/products', icon: Package },
        { label: 'Warranties', path: '/admin/warranties', icon: Shield },
        { label: 'Service records', path: '/admin/services', icon: Wrench },
      ],
    },
  ];

  const sections = mode === 'admin' ? adminNavSections : userNavSections;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-[#141517] text-[#A1A1AA] border-r border-white/[0.08] transition-transform duration-200 ease-out-expo lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-4 overflow-y-auto justify-between">
          <div>
            {sections.map((section, sIdx) => (
              <div key={sIdx} className={sIdx === 0 ? '' : 'mt-6'}>
                <div className="px-3 mb-2">
                  <span className="text-xs font-normal text-[#71717A]">
                    {section.title}
                  </span>
                </div>

                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/dashboard' || item.path === '/admin'}
                        onClick={() => onClose && onClose()}
                        className={({ isActive }) =>
                          `group flex items-center gap-2.5 h-9 px-3 rounded-[8px] text-[14px] transition-colors duration-150 ${
                            isActive
                              ? 'bg-[#222428] text-[#EDEDED] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : 'text-[#A1A1AA] font-normal hover:text-[#EDEDED] hover:bg-white/[0.04]'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                              <Icon
                                className={`w-4 h-4 transition-colors duration-150 ${
                                  isActive
                                    ? 'text-[#499D97]'
                                    : 'text-[#71717A] group-hover:text-[#A1A1AA]'
                                }`}
                                strokeWidth={1.5}
                              />
                            </span>
                            <span className="truncate">{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/[0.08]">
            <div className="p-3 bg-[#1D1F22] rounded-[10px] border border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-[6px] bg-[#0F6B68] text-white flex items-center justify-center font-medium text-xs flex-shrink-0">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-[#EDEDED] truncate">
                    {user?.name || 'User'}
                  </p>
                  <p className="text-xs text-[#71717A] truncate">
                    {user?.role === 'admin' ? 'Administrator' : 'Standard account'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
