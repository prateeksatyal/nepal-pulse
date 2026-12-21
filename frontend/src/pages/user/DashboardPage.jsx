import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Plus,
  ExternalLink,
  Mail,
  FileText,
  Check,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../../utils/dateUtils';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emailStatus, setEmailStatus] = useState({});

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReminder = async (warrantyId) => {
    setEmailStatus((prev) => ({ ...prev, [warrantyId]: 'sending' }));
    try {
      const res = await axiosClient.post(`/warranties/${warrantyId}/send-reminder`);
      setEmailStatus((prev) => ({
        ...prev,
        [warrantyId]: res.data.previewUrl ? 'sent-preview' : 'sent',
        [`${warrantyId}_preview`]: res.data.previewUrl,
      }));
    } catch {
      setEmailStatus((prev) => ({ ...prev, [warrantyId]: 'error' }));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading workspace" />;
  }

  const totalProducts = stats?.totalProducts || 0;
  const activeCount = stats?.activeWarranties || 0;
  const expiringCount = stats?.expiringSoonWarranties || 0;
  const expiredCount = stats?.expiredWarranties || 0;
  const totalWarranties = activeCount + expiringCount + expiredCount;
  const activeRatio = totalWarranties > 0 ? Math.round((activeCount / totalWarranties) * 100) : 0;

  const statCards = [
    {
      label: 'Tracked products',
      value: totalProducts,
      meta: `${totalWarranties} linked policies`,
      valueColor: 'text-[#18181B]',
      link: '/products',
    },
    {
      label: 'Active coverage',
      value: activeCount,
      meta: `${activeRatio}% of tracked warranties`,
      valueColor: 'text-[#15803D]',
      link: '/warranties?status=active',
    },
    {
      label: 'Expiring within 30 days',
      value: expiringCount,
      meta: expiringCount > 0 ? 'Requires renewal review' : 'No urgent renewals',
      valueColor: expiringCount > 0 ? 'text-[#A16207]' : 'text-[#18181B]',
      link: '/warranties?status=expiring soon',
    },
    {
      label: 'Expired warranties',
      value: expiredCount,
      meta: 'Coverage period elapsed',
      valueColor: expiredCount > 0 ? 'text-[#B91C1C]' : 'text-[#18181B]',
      link: '/warranties?status=expired',
    },
  ];

  return (
    <div className="w-full space-y-6 animate-fade-rise">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
        <div>
          <h1 className="text-[28px] font-medium text-[#18181B] tracking-[-0.02em] leading-[1.15]">
            Dashboard
          </h1>
          <p className="text-[14px] text-[#71717A] mt-1">
            Overview of equipment, warranty timelines, and recent service records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/products/new"
            className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150 shadow-xs"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add product</span>
          </Link>
          <Link
            to="/warranties/new"
            className="inline-flex items-center gap-2 h-9 px-3.5 bg-white hover:bg-[#EFECE6] text-[#18181B] text-[13px] font-medium rounded-[8px] border border-[#E4E2DC] transition-colors duration-150"
          >
            <Shield className="w-4 h-4 text-[#71717A]" strokeWidth={1.5} />
            <span>Add warranty</span>
          </Link>
          <Link
            to="/documents"
            className="inline-flex items-center gap-2 h-9 px-3.5 bg-white hover:bg-[#EFECE6] text-[#18181B] text-[13px] font-medium rounded-[8px] border border-[#E4E2DC] transition-colors duration-150"
          >
            <FileText className="w-4 h-4 text-[#71717A]" strokeWidth={1.5} />
            <span>Vault</span>
          </Link>
        </div>
      </div>

      {/* 4 Numeric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className="p-5 rounded-[12px] bg-white border border-[#E4E2DC] hover:border-[#D4D1C8] transition-colors duration-150 flex flex-col justify-between"
          >
            <span className="text-[13px] font-normal text-[#52525B]">
              {card.label}
            </span>
            <div className={`text-[30px] font-medium leading-none mt-3 tabular-nums ${card.valueColor}`}>
              {card.value}
            </div>
            <p className="text-xs text-[#71717A] mt-3 font-mono tabular-nums">
              {card.meta}
            </p>
          </Link>
        ))}
      </div>

      {/* Main Content Grid (8 : 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Expiring Soon & Upcoming Schedule */}
        <div className="lg:col-span-8 space-y-6">
          {/* Expiring Soon */}
          <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF9F6] border-b border-[#E4E2DC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[14px] font-medium text-[#18181B]">
                  Expiring within 30 days
                </h2>
                <span className="text-xs font-mono text-[#71717A] tabular-nums">
                  {expiringCount}
                </span>
              </div>
              <Link
                to="/warranties?status=expiring soon"
                className="text-[13px] font-medium text-[#0F6B68] hover:underline"
              >
                View all
              </Link>
            </div>

            {stats?.expiringSoonList && stats.expiringSoonList.length > 0 ? (
              <div className="divide-y divide-[#E4E2DC]">
                {stats.expiringSoonList.map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 table-row-hover"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="text-[14px] font-medium text-[#18181B] hover:text-[#0F6B68] transition-colors duration-150 inline-flex items-center gap-1.5"
                      >
                        <span className="truncate">{item.product_name}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#71717A] flex-shrink-0" strokeWidth={1.5} />
                      </Link>
                      <p className="text-xs text-[#71717A] mt-0.5 font-mono tabular-nums">
                        {item.provider} &middot; Ends {formatDate(item.end_date)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <StatusBadge status={item.status} daysRemaining={item.days_remaining} size="sm" />

                      <button
                        type="button"
                        onClick={() => handleSendReminder(item.id)}
                        disabled={emailStatus[item.id] === 'sending'}
                        className="h-8 px-3 text-xs font-medium text-[#18181B] bg-white hover:bg-[#F7F6F2] border border-[#E4E2DC] rounded-[6px] transition-colors duration-150 inline-flex items-center gap-1.5 disabled:opacity-50"
                        title="Send expiry alert email"
                      >
                        {emailStatus[item.id] === 'sent' || emailStatus[item.id] === 'sent-preview' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.75} />
                            <span>Sent</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.5} />
                            <span>{emailStatus[item.id] === 'sending' ? 'Sending...' : 'Send alert'}</span>
                          </>
                        )}
                      </button>

                      {emailStatus[`${item.id}_preview`] && (
                        <a
                          href={emailStatus[`${item.id}_preview`]}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium text-[#0F6B68] hover:underline"
                        >
                          Preview
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-[14px] font-medium text-[#18181B]">No warranties expiring soon</p>
                <p className="text-[13px] text-[#71717A] mt-1">
                  All tracked products have coverage extending beyond 30 days.
                </p>
              </div>
            )}
          </div>

          {/* Upcoming Expiration Schedule */}
          <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF9F6] border-b border-[#E4E2DC] flex items-center justify-between">
              <h3 className="text-[14px] font-medium text-[#18181B]">
                Upcoming expiration schedule
              </h3>
              <Link to="/warranties" className="text-[13px] font-medium text-[#0F6B68] hover:underline">
                All warranties
              </Link>
            </div>

            {stats?.upcomingExpiries && stats.upcomingExpiries.length > 0 ? (
              <div className="divide-y divide-[#E4E2DC]">
                {stats.upcomingExpiries.map((w) => (
                  <div
                    key={w.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 table-row-hover"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/products/${w.product_id}`}
                        className="text-[14px] font-medium text-[#18181B] hover:text-[#0F6B68] truncate block"
                      >
                        {w.product_name}
                      </Link>
                      <p className="text-xs text-[#71717A] truncate mt-0.5 font-mono tabular-nums">
                        {w.provider} &middot; Valid through {formatDate(w.end_date)}
                      </p>
                    </div>
                    <StatusBadge status={w.status} daysRemaining={w.days_remaining} size="sm" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#71717A] p-6 text-center">
                No active warranty records on file
              </p>
            )}
          </div>
        </div>

        {/* Right: Coverage Health & Recent Repairs */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[12px] border border-[#E4E2DC] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-medium text-[#18181B]">
                Coverage distribution
              </h3>
              <span className="text-xs font-mono text-[#15803D] tabular-nums">
                {activeRatio}% active
              </span>
            </div>

            <div className="w-full bg-[#EFECE6] rounded-[4px] h-2 overflow-hidden flex gap-0.5">
              <div
                style={{ width: `${activeRatio}%` }}
                className="bg-[#15803D] h-full"
              />
              <div
                style={{
                  width: `${totalWarranties > 0 ? (expiringCount / totalWarranties) * 100 : 0}%`,
                }}
                className="bg-[#A16207] h-full"
              />
              <div
                style={{
                  width: `${totalWarranties > 0 ? (expiredCount / totalWarranties) * 100 : 0}%`,
                }}
                className="bg-[#B91C1C] h-full"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E4E2DC] text-left">
              <div>
                <p className="text-xs text-[#71717A]">Active</p>
                <p className="text-[16px] font-medium text-[#15803D] tabular-nums mt-0.5">
                  {activeCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Expiring</p>
                <p className="text-[16px] font-medium text-[#A16207] tabular-nums mt-0.5">
                  {expiringCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Expired</p>
                <p className="text-[16px] font-medium text-[#B91C1C] tabular-nums mt-0.5">
                  {expiredCount}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF9F6] border-b border-[#E4E2DC] flex items-center justify-between">
              <h3 className="text-[14px] font-medium text-[#18181B]">
                Recent repairs
              </h3>
              <Link to="/services" className="text-[13px] font-medium text-[#0F6B68] hover:underline">
                All logs
              </Link>
            </div>

            {stats?.recentServices && stats.recentServices.length > 0 ? (
              <div className="divide-y divide-[#E4E2DC]">
                {stats.recentServices.map((s) => (
                  <div
                    key={s.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 table-row-hover"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#18181B] truncate">
                        {s.product_name}
                      </p>
                      <p className="text-xs text-[#71717A] truncate mt-0.5 font-mono tabular-nums">
                        {s.service_center} &middot; {formatDate(s.service_date)}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-medium text-[#18181B] tabular-nums flex-shrink-0">
                      {formatCurrency(s.cost)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#71717A] p-6 text-center">
                No service records logged yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
