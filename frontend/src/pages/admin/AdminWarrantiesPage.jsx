import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Eye,
  Mail,
  Check,
  Send,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/forms/SearchBar';
import { formatDate } from '../../utils/dateUtils';

export default function AdminWarrantiesPage() {
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [emailStatus, setEmailStatus] = useState({});
  const [batchSending, setBatchSending] = useState(false);
  const [batchResult, setBatchResult] = useState(null);

  useEffect(() => {
    fetchWarranties();
  }, [search, statusFilter, page]);

  const fetchWarranties = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/warranties', {
        params: { search, status: statusFilter || undefined, page, limit: 10 },
      });
      if (res.data.success) {
        setWarranties(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load warranties for admin:', err);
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
        [warrantyId]: 'sent',
        [`${warrantyId}_preview`]: res.data.previewUrl,
      }));
    } catch {
      setEmailStatus((prev) => ({ ...prev, [warrantyId]: 'error' }));
    }
  };

  const handleSendAllExpiring = async () => {
    setBatchSending(true);
    setBatchResult(null);
    try {
      const res = await axiosClient.post('/admin/send-expiring-reminders', { daysWindow: 30 });
      setBatchResult({
        type: 'success',
        message: res.data.message,
        results: res.data.results || [],
      });
    } catch (err) {
      setBatchResult({
        type: 'error',
        message: err.response?.data?.message || 'Failed to dispatch expiring warranty alerts.',
        results: [],
      });
    } finally {
      setBatchSending(false);
    }
  };

  return (
    <div className="w-full space-y-6 animate-fade-rise">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[28px] font-medium text-[#18181B] tracking-[-0.02em] leading-[1.15]">
              All warranties
            </h1>
            <span className="text-xs font-mono text-[#71717A] tabular-nums">
              {pagination.total || warranties.length} total
            </span>
          </div>
          <p className="text-[14px] text-[#71717A] mt-1">
            Coverage status and automatic daily expiry alerts across all accounts
          </p>
        </div>

        <button
          type="button"
          onClick={handleSendAllExpiring}
          disabled={batchSending}
          className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150 disabled:opacity-50 shadow-xs"
        >
          <Send className="w-4 h-4" strokeWidth={1.5} />
          <span>{batchSending ? 'Sending alerts...' : 'Send expiring alerts'}</span>
        </button>
      </div>

      {batchResult && (
        <div
          className={`p-4 rounded-[10px] border text-[13px] space-y-2 ${
            batchResult.type === 'success'
              ? 'bg-[#ECF7EF] border-[#15803D]/20 text-[#15803D]'
              : 'bg-[#FDECEC] border-[#B91C1C]/20 text-[#B91C1C]'
          }`}
        >
          <div className="flex items-center gap-2.5 font-medium">
            {batchResult.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
            )}
            <span>{batchResult.message}</span>
          </div>
          {batchResult.results.some((r) => r.previewUrl && String(r.previewUrl).startsWith('http')) && (
            <div className="flex flex-wrap gap-3 pl-6 text-xs">
              {batchResult.results
                .filter((r) => r.previewUrl && String(r.previewUrl).startsWith('http'))
                .map((r) => (
                  <a
                    key={r.warrantyId}
                    href={r.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline hover:opacity-80"
                  >
                    <span>Preview: {r.productName}</span>
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-[12px] border border-[#E4E2DC] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:flex-1">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search warranties by provider, type, or product"
          />
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-48 h-9 px-3 bg-white border border-[#E4E2DC] rounded-[8px] text-[13px] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68]"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="expiring soon">Expiring soon (&lt; 30d)</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Loading warranties" />
      ) : warranties.length === 0 ? (
        <EmptyState
          title="No warranties found"
          description={
            search || statusFilter
              ? 'No warranty records match your criteria.'
              : 'No warranties registered in the system.'
          }
          icon={Shield}
        />
      ) : (
        <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E4E2DC] text-xs font-medium text-[#71717A]">
                  <th className="py-3 px-4 font-medium">Product</th>
                  <th className="py-3 px-4 font-medium">Owner</th>
                  <th className="py-3 px-4 font-medium">Provider</th>
                  <th className="py-3 px-4 font-medium">Dates</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-center">Reminder</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]">
                {warranties.map((w) => (
                  <tr key={w.id} className="table-row-hover">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/warranties/${w.id}`}
                        className="font-medium text-[#18181B] hover:text-[#0F6B68] transition-colors duration-150 block truncate max-w-xs"
                      >
                        {w.product_name}
                      </Link>
                      <span className="text-xs text-[#71717A]">{w.product_brand}</span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-medium text-[#18181B] block">{w.owner_name || 'User'}</span>
                      <span className="text-xs text-[#71717A]">{w.owner_email}</span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#18181B]">{w.provider}</div>
                      <span className="text-xs text-[#71717A]">{w.warranty_type}</span>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums whitespace-nowrap">
                      <div className="text-[#18181B]">Ends {formatDate(w.end_date)}</div>
                      <span className="text-[#71717A]">Started {formatDate(w.start_date)}</span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={w.status} daysRemaining={w.days_remaining} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSendReminder(w.id)}
                          disabled={emailStatus[w.id] === 'sending'}
                          className="h-8 px-2.5 text-xs font-medium rounded-[6px] border border-[#E4E2DC] text-[#18181B] bg-white hover:bg-[#F7F6F2] transition-colors duration-150 inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {emailStatus[w.id] === 'sent' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.75} />
                              <span>Sent</span>
                            </>
                          ) : (
                            <>
                              <Mail className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.5} />
                              <span>{emailStatus[w.id] === 'sending' ? 'Sending...' : 'Send alert'}</span>
                            </>
                          )}
                        </button>
                        {emailStatus[`${w.id}_preview`] &&
                          String(emailStatus[`${w.id}_preview`]).startsWith('http') && (
                            <a
                              href={emailStatus[`${w.id}_preview`]}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-medium text-[#0F6B68] hover:underline inline-flex items-center gap-1"
                            >
                              <span>Preview</span>
                              <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                            </a>
                          )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/warranties/${w.id}`}
                        className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-[6px] border border-[#E4E2DC] text-[#18181B] bg-white hover:bg-[#F7F6F2] transition-colors duration-150"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.5} />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="block md:hidden divide-y divide-[#E4E2DC]">
            {warranties.map((w) => (
              <div key={w.id} className="p-4 space-y-2.5 table-row-hover">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/warranties/${w.id}`}
                      className="font-medium text-[14px] text-[#18181B] hover:text-[#0F6B68] truncate block"
                    >
                      {w.product_name}
                    </Link>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      {w.provider} &middot; {w.owner_name || 'User'}
                    </p>
                  </div>
                  <StatusBadge status={w.status} daysRemaining={w.days_remaining} size="sm" />
                </div>

                <div className="flex items-center justify-between text-xs text-[#52525B] pt-1">
                  <span className="font-mono tabular-nums">Ends {formatDate(w.end_date)}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSendReminder(w.id)}
                      disabled={emailStatus[w.id] === 'sending'}
                      className="h-7 px-2.5 text-xs font-medium rounded-[6px] border border-[#E4E2DC] text-[#18181B] bg-white hover:bg-[#F7F6F2]"
                    >
                      {emailStatus[w.id] === 'sent' ? 'Sent' : 'Send alert'}
                    </button>
                    <Link
                      to={`/warranties/${w.id}`}
                      className="h-7 px-2.5 text-xs font-medium rounded-[6px] border border-[#E4E2DC] text-[#18181B] bg-white hover:bg-[#F7F6F2] inline-flex items-center"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={pagination.page || 1}
            totalPages={pagination.totalPages || 1}
            totalItems={pagination.total || 0}
            pageSize={10}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      )}
    </div>
  );
}
