import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Plus,
  Eye,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  FileText,
  Wrench,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import SearchBar from '../../components/forms/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import Pagination from '../../components/common/Pagination';
import { formatDate, formatCurrency } from '../../utils/dateUtils';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('DESC');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [viewMode, setViewMode] = useState('table');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, categoryId, status, sortBy, order, page]);

  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get('/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/products', {
        params: {
          search,
          category_id: categoryId || undefined,
          status: status || undefined,
          sort_by: sortBy,
          order,
          page,
          limit: 10,
        },
      });
      if (res.data.success) {
        setProducts(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`/products/${productToDelete.id}`);
      setDeleteModalOpen(false);
      setProductToDelete(null);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-6 animate-fade-rise">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[28px] font-medium text-[#18181B] tracking-[-0.02em] leading-[1.15]">
              Products
            </h1>
            <span className="text-xs font-mono text-[#71717A] tabular-nums">
              {pagination.total || products.length} total
            </span>
          </div>
          <p className="text-[14px] text-[#71717A] mt-1">
            Registered equipment, purchase dates, and warranty status
          </p>
        </div>

        <Link
          to="/products/new"
          className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150 shadow-xs"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add product</span>
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-[12px] border border-[#E4E2DC] space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search products, brands, or serials"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <div className="flex items-center border border-[#E4E2DC] rounded-[8px] p-1 bg-[#F7F6F2]">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-[6px] transition-colors duration-150 ${
                  viewMode === 'table'
                    ? 'bg-white shadow-xs text-[#18181B]'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
                title="Table view"
              >
                <List className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-[6px] transition-colors duration-150 ${
                  viewMode === 'grid'
                    ? 'bg-white shadow-xs text-[#18181B]'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E4E2DC]">
          <div>
            <label className="block text-xs font-normal text-[#71717A] mb-1.5">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-3 bg-white border border-[#E4E2DC] rounded-[8px] text-[13px] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68]"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-normal text-[#71717A] mb-1.5">
              Warranty status
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-3 bg-white border border-[#E4E2DC] rounded-[8px] text-[13px] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68]"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="expiring soon">Expiring soon (&lt; 30d)</option>
              <option value="expired">Expired</option>
              <option value="no warranty">No warranty</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-normal text-[#71717A] mb-1.5">
              Sort by
            </label>
            <select
              value={`${sortBy}-${order}`}
              onChange={(e) => {
                const [sb, ord] = e.target.value.split('-');
                setSortBy(sb);
                setOrder(ord);
                setPage(1);
              }}
              className="w-full h-9 px-3 bg-white border border-[#E4E2DC] rounded-[8px] text-[13px] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#0F6B68]/20 focus:border-[#0F6B68]"
            >
              <option value="created_at-DESC">Recently added</option>
              <option value="name-ASC">Product name (A to Z)</option>
              <option value="brand-ASC">Brand name (A to Z)</option>
              <option value="purchase_date-DESC">Purchase date (newest)</option>
              <option value="warranty_end_date-ASC">Warranty expiry (soonest)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Loading products" />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            search || categoryId || status
              ? 'No products match the current filters.'
              : 'No equipment registered yet. Add your first product to begin.'
          }
          icon={Package}
          actionButton={
            <Link
              to="/products/new"
              className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F6B68] hover:bg-[#0B5552] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Add product</span>
            </Link>
          }
        />
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E4E2DC] text-xs font-medium text-[#71717A]">
                  <th className="py-3 px-4 font-medium">Product and model</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Purchase info</th>
                  <th className="py-3 px-4 font-medium">Warranty status</th>
                  <th className="py-3 px-4 font-medium text-center">Files and repairs</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]">
                {products.map((p) => (
                  <tr key={p.id} className="table-row-hover">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-[6px] bg-[#F7F6F2] text-[#52525B] font-medium flex items-center justify-center border border-[#E4E2DC] flex-shrink-0 text-xs">
                          {p.name ? p.name.charAt(0).toUpperCase() : 'P'}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/products/${p.id}`}
                            className="font-medium text-[#18181B] hover:text-[#0F6B68] transition-colors duration-150 truncate block"
                          >
                            {p.name}
                          </Link>
                          <div className="flex items-center gap-1.5 text-xs text-[#71717A]">
                            <span>{p.brand}</span>
                            {p.model && <span>&middot; {p.model}</span>}
                            {p.serial_number && (
                              <span className="font-mono text-[11px] text-[#71717A]">
                                SN {p.serial_number}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[#52525B]">
                      {p.category_name || <span className="text-[#71717A]">Uncategorized</span>}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                      <div className="text-[#18181B]">{formatDate(p.purchase_date)}</div>
                      {p.purchase_price > 0 && (
                        <span className="text-[#71717A]">
                          {formatCurrency(p.purchase_price)}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.warranty_status} daysRemaining={p.days_remaining} size="sm" />
                      {p.warranty_end_date && (
                        <div className="text-[11px] text-[#71717A] font-mono tabular-nums mt-1">
                          {formatDate(p.warranty_end_date)}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-3 text-xs font-mono text-[#71717A] tabular-nums">
                        <span className="inline-flex items-center gap-1" title="Receipts">
                          <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{p.receipt_count || 0}</span>
                        </span>
                        <span className="inline-flex items-center gap-1" title="Repairs">
                          <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{p.service_count || 0}</span>
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/products/${p.id}`}
                          className="p-2 text-[#71717A] hover:text-[#0F6B68] hover:bg-[#F7F6F2] rounded-[6px] transition-colors duration-150"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        </Link>
                        <Link
                          to={`/products/${p.id}/edit`}
                          className="p-2 text-[#71717A] hover:text-[#18181B] hover:bg-[#F7F6F2] rounded-[6px] transition-colors duration-150"
                          title="Edit product"
                        >
                          <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(p)}
                          className="p-2 text-[#71717A] hover:text-[#B91C1C] hover:bg-[#FDECEC] rounded-[6px] transition-colors duration-150"
                          title="Delete product"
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
            {products.map((p) => (
              <div key={p.id} className="p-4 space-y-2.5 table-row-hover">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${p.id}`}
                      className="font-medium text-[14px] text-[#18181B] hover:text-[#0F6B68] truncate block"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      {p.brand} {p.category_name ? `· ${p.category_name}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={p.warranty_status} daysRemaining={p.days_remaining} size="sm" />
                </div>

                <div className="flex items-center justify-between text-xs text-[#52525B] pt-1">
                  <span className="font-mono tabular-nums">
                    {formatDate(p.purchase_date)}
                    {p.purchase_price > 0 ? ` · ${formatCurrency(p.purchase_price)}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link to={`/products/${p.id}`} className="p-1.5 text-[#71717A] hover:text-[#0F6B68]">
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link to={`/products/${p.id}/edit`} className="p-1.5 text-[#71717A] hover:text-[#18181B]">
                      <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(p)}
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
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-[12px] border border-[#E4E2DC] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-xs text-[#71717A]">
                      {p.category_name || 'Uncategorized'}
                    </span>
                    <StatusBadge status={p.warranty_status} daysRemaining={p.days_remaining} size="sm" />
                  </div>

                  <h3 className="text-[15px] font-medium text-[#18181B] truncate">
                    {p.name}
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5 mb-4">
                    {p.brand} {p.model ? `· ${p.model}` : ''}
                  </p>

                  <div className="grid grid-cols-2 gap-3 py-3 border-t border-[#E4E2DC] text-xs">
                    <div>
                      <p className="text-[#71717A]">Purchased</p>
                      <p className="font-mono text-[#18181B] tabular-nums mt-0.5">
                        {formatDate(p.purchase_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#71717A]">Price</p>
                      <p className="font-mono text-[#18181B] tabular-nums mt-0.5">
                        {p.purchase_price > 0 ? formatCurrency(p.purchase_price) : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E4E2DC] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 font-mono text-[#71717A] tabular-nums">
                    <span className="flex items-center gap-1" title="Receipts">
                      <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {p.receipt_count || 0}
                    </span>
                    <span className="flex items-center gap-1" title="Repairs">
                      <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {p.service_count || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/products/${p.id}`}
                      className="p-1.5 text-[#71717A] hover:text-[#0F6B68] rounded-[6px] transition-colors duration-150"
                      title="View"
                    >
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link
                      to={`/products/${p.id}/edit`}
                      className="p-1.5 text-[#71717A] hover:text-[#18181B] rounded-[6px] transition-colors duration-150"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(p)}
                      className="p-1.5 text-[#71717A] hover:text-[#B91C1C] rounded-[6px] transition-colors duration-150"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[12px] border border-[#E4E2DC] overflow-hidden">
            <Pagination
              currentPage={pagination.page || 1}
              totalPages={pagination.totalPages || 1}
              totalItems={pagination.total || 0}
              pageSize={10}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? All associated warranties, receipts, and service logs will be removed.`}
        confirmText="Delete product"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
