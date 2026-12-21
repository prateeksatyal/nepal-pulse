import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Shield,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Mail,
  Check,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/forms/SearchBar';
import { formatDate } from '../../utils/dateUtils';

export default function WarrantiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [warrantyToDelete, setWarrantyToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [emailStatus, setEmailStatus] = useState({});

  useEffect(() => {
    const paramStatus = searchParams.get('status') || '';
    if (paramStatus !== statusFilter) {
      setStatusFilter(paramStatus);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchWarranties();
  }, [statusFilter, search, page]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    if (value) {
      setSearchParams({ status: value });
    } else {
      setSearchParams({});
    }
  };

  const fetchWarranties = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/warranties', {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
          page,
          limit: 10,
        },
      });
      if (res.data.success) {
        setWarranties(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load warranties:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (w) => {
    setWarrantyToDelete(w);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!warrantyToDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`/warranties/${warrantyToDelete.id}`);
      setDeleteModalOpen(false);
      setWarrantyToDelete(null);
      fetchWarranties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete warranty.');
    } finally {
      setDeleting(false);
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

  return (
    <div className="w-full space-y-6 animate-fade-rise">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[28px] font-medium text-[#18181B] tracking-[-0.02em] leading-[1.15]">
              Warranties
            </h1>
            <span className="text-xs font-mono text-[#71717A] tabular-nums">
              {pagination.total || warranties.length} total
            </span>
          </div>
          <p className="text-[14px] text-[#71717A] mt-1">
            Track active, expiring, and expired coverage across all products
          </p>
        </div>

        <Link
          to="/warranties/new"
          className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150 shadow-xs"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add warranty</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-[12px] border border-[#E4E2DC] flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by provider, policy type, or product"
          />
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full sm:w-52 h-9 px-3 bg-white border border-[#E4E2DC] rounded-[8px] text-[13px] font-normal text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68]"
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
              ? 'No warranties matched your current filter.'
              : 'No warranty policies recorded yet. Attach a warranty to an equipment item.'
          }
          icon={Shield}
          actionButton={
            <Link
              to="/warranties/new"
              className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Add warranty</span>
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E4E2DC] text-xs font-medium text-[#71717A]">
                  <th className="py-3 px-4 font-medium">Product</th>
                  <th className="py-3 px-4 font-medium">Provider and policy</th>
                  <th className="py-3 px-4 font-medium">Coverage period</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-center">Expiry alert</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]">
                {warranties.map((w) => (
                  <tr key={w.id} className="table-row-hover">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/products/${w.product_id}`}
                        className="font-medium text-[#18181B] hover:text-[#0F6B68] transition-colors duration-150 block truncate max-w-xs"
                      >
                        {w.product_name}
                      </Link>
                      <span className="text-xs text-[#71717A]">{w.product_brand}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#18181B]">{w.provider}</div>
                      <span className="text-xs text-[#71717A]">{w.warranty_type}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[#52525B] font-mono text-xs tabular-nums">
                      <div className="text-[#18181B]">Ends {formatDate(w.end_date)}</div>
                      <span className="text-[#71717A]">Started {formatDate(w.start_date)}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={w.status} daysRemaining={w.days_remaining} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-center">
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
                        {emailStatus[`${w.id}_preview`] && (
                          <a
                            href={emailStatus[`${w.id}_preview`]}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-medium text-[#0F6B68] hover:underline"
                          >
                            Preview
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/warranties/${w.id}`}
                          className="p-2 text-[#71717A] hover:text-[#0F6B68] hover:bg-[#F7F6F2] rounded-[6px] transition-colors duration-150"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        </Link>
                        <Link
                          to={`/warranties/${w.id}/edit`}
                          className="p-2 text-[#71717A] hover:text-[#18181B] hover:bg-[#F7F6F2] rounded-[6px] transition-colors duration-150"
                          title="Edit warranty"
                        >
                          <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(w)}
                          className="p-2 text-[#71717A] hover:text-[#B91C1C] hover:bg-[#FDECEC] rounded-[6px] transition-colors duration-150"
                          title="Delete warranty"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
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
                      to={`/products/${w.product_id}`}
                      className="font-medium text-[14px] text-[#18181B] hover:text-[#0F6B68] truncate block"
                    >
                      {w.product_name}
                    </Link>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      {w.provider} &middot; {w.warranty_type}
                    </p>
                  </div>
                  <StatusBadge status={w.status} daysRemaining={w.days_remaining} size="sm" />
                </div>

                <div className="flex items-center justify-between text-xs text-[#52525B] pt-1">
                  <span className="font-mono tabular-nums">
                    Ends {formatDate(w.end_date)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link to={`/warranties/${w.id}`} className="p-1.5 text-[#71717A] hover:text-[#0F6B68]">
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link to={`/warranties/${w.id}/edit`} className="p-1.5 text-[#71717A] hover:text-[#18181B]">
                      <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(w)}
                      className="p-1.5 text-[#71717A] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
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

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete warranty policy"
        message={`Are you sure you want to delete the warranty provided by "${warrantyToDelete?.provider}" for "${warrantyToDelete?.product_name}"?`}
        confirmText="Delete warranty"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
