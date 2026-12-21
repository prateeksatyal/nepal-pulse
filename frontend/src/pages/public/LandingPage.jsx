import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Package,
  Wrench,
  FileCheck,
  BellRing,
  Search,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';

export default function LandingPage() {
  const { user } = useAuth();

  const capabilities = [
    {
      title: 'Centralized asset inventory',
      desc: 'Catalog equipment with model numbers, serial numbers, purchase dates, and vendor details in one searchable ledger.',
      icon: Package,
    },
    {
      title: 'Automated warranty countdowns',
      desc: 'Track active, expiring under 30 days, and expired policies with live remaining-day calculations.',
      icon: Clock,
    },
    {
      title: 'Maintenance and service logs',
      desc: 'Record repair visits, service centers, replacement parts, and out-of-pocket costs per device.',
      icon: Wrench,
    },
    {
      title: 'Private document vault',
      desc: 'Keep original purchase invoices and warranty cards in private object storage with signed retrieval links.',
      icon: FileCheck,
    },
    {
      title: 'Advance expiry alerts',
      desc: 'Dispatch email reminders before coverage lapses so claims and renewals happen on time.',
      icon: BellRing,
    },
    {
      title: 'Structured search and filters',
      desc: 'Filter inventory instantly across product names, brands, categories, serial numbers, and coverage status.',
      icon: Search,
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Register equipment',
      desc: 'Add each product with its model, serial number, purchase date, price, and original invoice.',
    },
    {
      step: '02',
      title: 'Attach warranty terms',
      desc: 'Bind manufacturer coverage dates, extended protection plans, and scanned policy cards.',
    },
    {
      step: '03',
      title: 'Monitor and maintain',
      desc: 'Track upcoming expirations, send reminder alerts, and log every service visit in one history.',
    },
  ];

  const previewRows = [
    {
      name: 'MacBook Pro 16"',
      meta: 'Apple · Laptop · SN C02Z84',
      provider: 'AppleCare+ Protection',
      status: 'active',
      daysRemaining: 240,
      progress: 68,
      barColor: 'bg-[#15803D]',
    },
    {
      name: 'Dell UltraSharp 32"',
      meta: 'Dell · Monitor · SN DL9912',
      provider: 'Dell ProSupport',
      status: 'expiring soon',
      daysRemaining: 18,
      progress: 12,
      barColor: 'bg-[#A16207]',
    },
    {
      name: 'ThinkPad X1 Carbon',
      meta: 'Lenovo · Laptop · SN PF3K81',
      provider: 'Premier Onsite 3Y',
      status: 'active',
      daysRemaining: 412,
      progress: 82,
      barColor: 'bg-[#15803D]',
    },
    {
      name: 'Sony WH-1000XM5',
      meta: 'Sony · Audio · SN SN4420',
      provider: 'Manufacturer Standard',
      status: 'expired',
      daysRemaining: -42,
      progress: 0,
      barColor: 'bg-[#B91C1C]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#18181B] flex flex-col antialiased selection:bg-[#0F6B68] selection:text-white">
      {/* Quiet Navigation */}
      <header className="bg-[#F7F6F2]/90 backdrop-blur-sm border-b border-[#E4E2DC] sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#0F6B68] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="font-semibold text-[#18181B] text-[16px] leading-none">
              WarrantyFlow
            </span>
          </Link>

          <nav className="flex items-center gap-5">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 h-9 px-4 text-[14px] font-medium text-white bg-[#0F6B68] hover:bg-[#0B5552] rounded-[8px] transition-colors duration-150"
              >
                <span>Open workspace</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-[14px] font-normal text-[#52525B] hover:text-[#18181B] transition-colors duration-150"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center h-9 px-4 text-[14px] font-medium text-white bg-[#0F6B68] hover:bg-[#0B5552] rounded-[8px] transition-colors duration-150"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero: Asymmetric Split */}
      <section className="py-16 lg:py-24 px-6 lg:px-8 max-w-[1440px] mx-auto w-full animate-fade-rise">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Headline, Subhead, Primary + Secondary CTA */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-[36px] sm:text-[44px] lg:text-[52px] font-medium text-[#18181B] tracking-[-0.025em] leading-[1.06]">
              Track every product warranty before coverage lapses
            </h1>

            <p className="text-[18px] text-[#52525B] leading-[1.55] max-w-[34rem] font-normal">
              Keep hardware serials, purchase receipts, expiration countdowns, and repair history in one calm ledger
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 h-11 px-5 text-[14px] font-medium text-white bg-[#0F6B68] hover:bg-[#0B5552] rounded-[8px] transition-colors duration-150 shadow-xs"
              >
                <span>Create account</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center h-11 px-5 text-[14px] font-medium text-[#18181B] bg-white border border-[#E4E2DC] hover:bg-[#EFECE6] rounded-[8px] transition-colors duration-150"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Right: Live Product Ledger Moment */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[16px] border border-[#E4E2DC] shadow-md overflow-hidden">
              {/* Ledger Header */}
              <div className="bg-[#FAF9F6] px-6 py-4 border-b border-[#E4E2DC] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-[14px] font-medium text-[#18181B]">
                    Coverage ledger
                  </span>
                  <span className="text-xs font-mono text-[#71717A]">
                    14 tracked assets
                  </span>
                </div>
                <span className="text-xs font-mono text-[#15803D] tabular-nums">
                  71% active coverage
                </span>
              </div>

              {/* Proportional Coverage Bar + 4 Compact Numeric Stats */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-[#F7F6F2] border border-[#E4E2DC] rounded-[10px]">
                    <span className="text-xs text-[#71717A] block">Products</span>
                    <span className="text-[24px] font-medium text-[#18181B] leading-tight mt-1 block tabular-nums">
                      14
                    </span>
                  </div>
                  <div className="p-4 bg-[#F7F6F2] border border-[#E4E2DC] rounded-[10px]">
                    <span className="text-xs text-[#71717A] block">Active</span>
                    <span className="text-[24px] font-medium text-[#15803D] leading-tight mt-1 block tabular-nums">
                      10
                    </span>
                  </div>
                  <div className="p-4 bg-[#F7F6F2] border border-[#E4E2DC] rounded-[10px]">
                    <span className="text-xs text-[#71717A] block">Expiring soon</span>
                    <span className="text-[24px] font-medium text-[#A16207] leading-tight mt-1 block tabular-nums">
                      2
                    </span>
                  </div>
                  <div className="p-4 bg-[#F7F6F2] border border-[#E4E2DC] rounded-[10px]">
                    <span className="text-xs text-[#71717A] block">Expired</span>
                    <span className="text-[24px] font-medium text-[#B91C1C] leading-tight mt-1 block tabular-nums">
                      2
                    </span>
                  </div>
                </div>

                {/* Proportional Bar */}
                <div className="space-y-2">
                  <div className="w-full h-2 bg-[#EFECE6] rounded-[4px] overflow-hidden flex gap-0.5">
                    <div className="bg-[#15803D] h-full" style={{ width: '71%' }} />
                    <div className="bg-[#A16207] h-full" style={{ width: '14.5%' }} />
                    <div className="bg-[#B91C1C] h-full" style={{ width: '14.5%' }} />
                  </div>
                </div>

                {/* Ledger Rows */}
                <div className="border border-[#E4E2DC] rounded-[10px] overflow-hidden">
                  <div className="bg-[#FAF9F6] px-4 py-2.5 border-b border-[#E4E2DC] text-xs font-medium text-[#71717A] grid grid-cols-12 gap-2">
                    <span className="col-span-5">Equipment</span>
                    <span className="col-span-4">Coverage plan</span>
                    <span className="col-span-3 text-right">Status</span>
                  </div>
                  <div className="divide-y divide-[#E4E2DC]">
                    {previewRows.map((row) => (
                      <div
                        key={row.name}
                        className="px-4 py-3 grid grid-cols-12 gap-2 items-center bg-white"
                      >
                        <div className="col-span-5 min-w-0">
                          <p className="text-[13px] font-medium text-[#18181B] truncate">
                            {row.name}
                          </p>
                          <p className="text-xs font-mono text-[#71717A] truncate mt-0.5">
                            {row.meta}
                          </p>
                        </div>
                        <div className="col-span-4 min-w-0 pr-2">
                          <p className="text-[13px] text-[#52525B] truncate">
                            {row.provider}
                          </p>
                          <div className="w-full h-1 bg-[#EFECE6] rounded-full mt-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.barColor}`}
                              style={{ width: `${row.progress}%` }}
                            />
                          </div>
                        </div>
                        <div className="col-span-3 flex justify-end">
                          <StatusBadge
                            status={row.status}
                            daysRemaining={row.daysRemaining}
                            size="sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-4 py-3 bg-[#FAF9F6] border border-[#E4E2DC] rounded-[10px] flex items-center justify-between text-xs text-[#52525B]">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#0F6B68]" strokeWidth={1.5} />
                    <span>Purchase invoices and policy cards archived in private vault</span>
                  </div>
                  <span className="font-mono text-[#71717A] hidden sm:inline">
                    Signed URLs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-20 bg-white border-y border-[#E4E2DC]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <h2 className="text-[28px] font-medium text-[#18181B] tracking-[-0.015em] leading-[1.2]">
              Built for clear equipment records
            </h2>
            <p className="mt-3 text-[15px] text-[#52525B] leading-[1.5]">
              Every receipt, policy date, and repair invoice stays linked to the hardware it covers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-[12px] border border-[#E4E2DC] bg-[#F7F6F2]/50 hover:border-[#D4D1C8] transition-colors duration-150"
                >
                  <Icon className="w-4 h-4 text-[#71717A] mb-4" strokeWidth={1.5} />
                  <h3 className="text-[15px] font-medium text-[#18181B] mb-2">
                    {cap.title}
                  </h3>
                  <p className="text-[14px] text-[#52525B] leading-[1.55]">
                    {cap.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-20 px-6 lg:px-8 max-w-[1440px] mx-auto w-full">
        <div className="max-w-xl mb-12">
          <h2 className="text-[28px] font-medium text-[#18181B] tracking-[-0.015em] leading-[1.2]">
            How WarrantyFlow works
          </h2>
          <p className="mt-3 text-[15px] text-[#52525B] leading-[1.5]">
            Three steps from initial purchase to full lifecycle coverage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {workflowSteps.map((s) => (
            <div
              key={s.step}
              className="p-6 rounded-[12px] border border-[#E4E2DC] bg-white"
            >
              <span className="text-xs font-mono font-medium text-[#0F6B68] block mb-3">
                {s.step}
              </span>
              <h3 className="text-[15px] font-medium text-[#18181B] mb-2">
                {s.title}
              </h3>
              <p className="text-[14px] text-[#52525B] leading-[1.55]">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-[#141517] text-[#EDEDED]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-[22px] font-medium text-[#EDEDED] tracking-[-0.015em]">
              Keep every warranty within reach
            </h3>
            <p className="text-[14px] text-[#A1A1AA] mt-1.5">
              Start organizing hardware warranties, invoices, and service history.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center h-10 px-5 text-[14px] font-medium text-[#141517] bg-[#EDEDED] hover:bg-white rounded-[8px] transition-colors duration-150"
            >
              Create account
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center h-10 px-5 text-[14px] font-medium text-[#EDEDED] bg-[#222428] border border-white/10 hover:bg-[#2B2E33] rounded-[8px] transition-colors duration-150"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E4E2DC] py-6 text-xs text-[#71717A]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F6B68]" strokeWidth={1.5} />
            <span className="font-medium text-[#18181B]">WarrantyFlow</span>
            <span>&mdash; Equipment and warranty ledger</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-[#71717A]">
            <Link to="/login" className="hover:text-[#18181B] transition-colors duration-150">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-[#18181B] transition-colors duration-150">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
