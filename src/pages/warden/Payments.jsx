import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Edit2
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getPaymentDisplayStatus } from '../../utils/calculations';

export const Payments = () => {
  const { payments, metrics, updatePaymentRecord } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [hostelFilter, setHostelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const [editingPayment, setEditingPayment] = useState(null);
  const [editForm, setEditForm] = useState({ amount: 0, amountPaid: 0, dueDate: '', paymentMethod: 'Hostel Office Record', note: '' });
  const [editError, setEditError] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (p) => {
    setEditingPayment(p);
    setEditError('');
    setIsSavingEdit(false);
    setEditForm({
      amount: p.amount || 0,
      amountPaid: p.amountPaid !== undefined ? p.amountPaid : (p.status === 'Paid' ? p.amount : 0),
      dueDate: p.dueDate || '',
      paymentMethod: p.paymentMethod || 'Hostel Office Record',
      note: ''
    });
  };

  const handleSavePaymentEdit = (e) => {
    e.preventDefault();
    if (!editingPayment || isSavingEdit) return;

    const totalAmount = Number(editForm.amount);
    const paidAmount = Number(editForm.amountPaid);

    if (Number.isNaN(totalAmount) || totalAmount < 0) {
      setEditError('Total fee amount must be 0 or greater.');
      return;
    }
    if (Number.isNaN(paidAmount) || paidAmount < 0) {
      setEditError('Amount already paid cannot be negative.');
      return;
    }
    if (paidAmount > totalAmount) {
      setEditError('Amount already paid cannot exceed the total fee amount.');
      return;
    }
    if (!editForm.dueDate) {
      setEditError('Please select a valid payment due date.');
      return;
    }

    setEditError('');
    setIsSavingEdit(true);
    try {
      updatePaymentRecord(editingPayment.id, {
        amount: totalAmount,
        amountPaid: paidAmount,
        dueDate: editForm.dueDate,
        paymentMethod: editForm.paymentMethod,
        note: editForm.note.trim() || undefined
      });
      setEditingPayment(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Dynamic counts using computed display status
  const paidCount = useMemo(
    () => payments.filter((p) => getPaymentDisplayStatus(p) === 'Paid').length,
    [payments]
  );
  const partialCount = useMemo(
    () => payments.filter((p) => getPaymentDisplayStatus(p) === 'Partially Paid').length,
    [payments]
  );
  const dueSoonCount = useMemo(
    () => payments.filter((p) => getPaymentDisplayStatus(p) === 'Due Soon').length,
    [payments]
  );
  const overdueCount = useMemo(
    () => payments.filter((p) => getPaymentDisplayStatus(p) === 'Overdue').length,
    [payments]
  );

  // Filter payments
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        p.studentName.toLowerCase().includes(q) ||
        p.studentId.toLowerCase().includes(q) ||
        p.feeType.toLowerCase().includes(q) ||
        (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(q)) ||
        (p.room && String(p.room).toLowerCase().includes(q)) ||
        (p.hostel && p.hostel.toLowerCase().includes(q));

      const paymentHostel = p.hostel || p.block || '';
      const matchesHostel = hostelFilter === 'All' || paymentHostel === hostelFilter;
      const displayStatus = getPaymentDisplayStatus(p);
      const matchesStatus = statusFilter === 'All' || displayStatus === statusFilter;

      return matchesSearch && matchesHostel && matchesStatus;
    });
  }, [payments, searchQuery, hostelFilter, statusFilter]);

  // Paginate
  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPayments.slice(start, start + pageSize);
  }, [filteredPayments, currentPage, pageSize]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setHostelFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Payments
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Fee ledger and invoice records synchronized across warden and student portals.
          </p>
        </div>
      </div>

      {/* 2. Dynamic Financial & Status Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Total Collected</span>
            <div className="p-1.5 rounded-lg bg-[#E7F1E8] text-[#58775D]">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#58775D]">
            {formatCurrency(metrics.payments.collected, true)}
          </p>
          <span className="text-[11px] text-[#756963] block">
            {paidCount} invoices settled in full
          </span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Outstanding Dues</span>
            <div className="p-1.5 rounded-lg bg-[#FAF5F1] text-[#8D5961]">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#443631]">
            {formatCurrency(metrics.payments.pending, true)}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Total pending installment balances
          </span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Due Soon / Partial</span>
            <div className="p-1.5 rounded-lg bg-[#F6EAD7] text-[#A47745]">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#A47745]">
            {dueSoonCount + partialCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            {dueSoonCount} due soon • {partialCount} partial
          </span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Overdue Accounts</span>
            <div className="p-1.5 rounded-lg bg-[#F1DDDD] text-[#9A5D64]">
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#9A5D64]">
            {overdueCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Past due date with balance
          </span>
        </div>
      </div>

      {/* 3. Search & Filters Ribbon */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
            <input
              type="text"
              placeholder="Search resident, student ID, room (e.g. 203), or invoice..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Hostel Filter */}
          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={hostelFilter}
              onChange={(e) => {
                setHostelFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Hostels</option>
              <option value="Rose Hostel">Rose Hostel</option>
              <option value="Maple Hostel">Maple Hostel</option>
              <option value="Nightingale Hostel">Nightingale Hostel</option>
              <option value="Bloom Hostel">Bloom Hostel</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Invoices ({payments.length})</option>
              <option value="Paid">Paid ({paidCount})</option>
              <option value="Due Soon">Due Soon ({dueSoonCount})</option>
              <option value="Overdue">Overdue ({overdueCount})</option>
              <option value="Partially Paid">Partially Paid ({partialCount})</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Payment Ledger Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        {filteredPayments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment records found"
            description="No resident invoices match your current search or filter criteria."
            actionText="Clear All Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Resident</th>
                  <th className="px-5 py-3.5">Hostel & Room</th>
                  <th className="px-5 py-3.5">Fee Type</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Paid / Balance</th>
                  <th className="px-5 py-3.5">Due Date</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4DD]/60">
                {paginatedPayments.map((p) => {
                  const displayStatus = getPaymentDisplayStatus(p);
                  return (
                    <tr key={p.id} className="hover:bg-[#FFFAF7] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={p.studentName} size="xs" />
                          <div>
                            <p className="font-semibold text-[#443631]">{p.studentName}</p>
                            <p className="text-[11px] text-[#8D5961] font-mono">{p.studentId}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-[#51433E]">
                        <p className="font-medium">{p.hostel || p.block}</p>
                        <p className="text-[10px] text-[#8B7D76]">Room {p.room} (Floor {p.floor || 1})</p>
                      </td>

                      <td className="px-5 py-3.5 text-[#51433E]">
                        <p className="font-medium truncate max-w-[170px]">{p.feeType}</p>
                        <p className="text-[10px] font-mono text-[#8B7D76]">{p.invoiceNumber || p.id}</p>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-[#443631]">
                        {formatCurrency(p.amount)}
                      </td>

                      <td className="px-5 py-3.5 text-xs">
                        <p className="font-semibold text-[#58775D]">
                          Paid: {formatCurrency(p.amountPaid !== undefined ? p.amountPaid : (p.status === 'Paid' ? p.amount : 0))}
                        </p>
                        {p.balance > 0 ? (
                          <p className="text-[10px] text-[#9A5D64] font-medium">
                            Bal: {formatCurrency(p.balance)}
                          </p>
                        ) : (
                          <p className="text-[10px] text-[#8B7D76]">
                            Bal: ₹0
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-[#756963]">
                        {formatDate(p.dueDate)}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <StatusBadge status={displayStatus} size="xs" />
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#8D5961] hover:bg-[#7C4D55] rounded-[10px] transition-colors shadow-xs inline-flex items-center gap-1"
                            title="Update Fee & Due Date"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Update Fee</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalItems={filteredPayments.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Edit Fee Record Modal */}
      <Modal
        isOpen={!!editingPayment}
        onClose={() => setEditingPayment(null)}
        title={`Update Fee Record — ${editingPayment?.studentName}`}
        subtitle={editingPayment?.feeType}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSavePaymentEdit} className="space-y-4 text-xs" noValidate>
          {editError && (
            <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] font-medium border border-[#EAD9D5]" role="alert">
              {editError}
            </div>
          )}
          <div>
            <label htmlFor="edit-fee-total" className="block font-semibold text-[#443631] mb-1">
              Total Fee Amount (INR)
            </label>
            <input
              id="edit-fee-total"
              type="number"
              min="0"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
              value={editForm.amount}
              onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="edit-fee-paid" className="block font-semibold text-[#443631] mb-1">
              Amount Already Paid (INR)
            </label>
            <input
              id="edit-fee-paid"
              type="number"
              min="0"
              max={editForm.amount}
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
              value={editForm.amountPaid}
              onChange={(e) => setEditForm({ ...editForm, amountPaid: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-fee-due" className="block font-semibold text-[#443631] mb-1">
                Payment Due Date
              </label>
              <input
                id="edit-fee-due"
                type="date"
                required
                className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
                value={editForm.dueDate}
                onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="edit-fee-method" className="block font-semibold text-[#443631] mb-1">
                Payment Record Source
              </label>
              <select
                id="edit-fee-method"
                className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
                value={editForm.paymentMethod}
                onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}
              >
                <option value="Hostel Office Record">Hostel Office Record</option>
                <option value="Bank Challan / NEFT">Bank Challan / NEFT</option>
                <option value="Demand Draft">Demand Draft</option>
                <option value="University Accounts Sync">University Accounts Sync</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="edit-fee-note" className="block font-semibold text-[#443631] mb-1">
              Update Note (Optional)
            </label>
            <input
              id="edit-fee-note"
              type="text"
              placeholder="e.g. Verified at hostel office"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
              value={editForm.note}
              onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
            />
          </div>

          <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] flex justify-between">
            <span className="text-[#756963]">Calculated Pending Balance:</span>
            <strong className="text-[#8D5961]">
              {formatCurrency(Math.max(0, Number(editForm.amount) - Number(editForm.amountPaid)))}
            </strong>
          </div>

          <div className="pt-3 border-t border-[#EEE4DD] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingPayment(null)}
              className="px-4 py-2 font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingEdit}
              className="btn-primary shadow-subtle disabled:opacity-60"
            >
              {isSavingEdit ? 'Updating...' : 'Update & Notify Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
