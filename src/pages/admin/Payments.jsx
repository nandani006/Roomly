import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { PaymentReceiptModal } from '../../components/payments/PaymentReceiptModal';
import { MockPaymentGatewayModal } from '../../components/payments/MockPaymentGatewayModal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const Payments = () => {
  const { payments, metrics } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [hostelFilter, setHostelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedPaymentForCheckout, setSelectedPaymentForCheckout] = useState(null);

  // Dynamic counts for status pills
  const paidCount = useMemo(() => payments.filter((p) => p.status === 'Paid').length, [payments]);
  const partialCount = useMemo(() => payments.filter((p) => p.status === 'Partial').length, [payments]);
  const pendingCount = useMemo(() => payments.filter((p) => p.status === 'Pending' || p.status === 'Overdue').length, [payments]);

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
      const matchesStatus =
        statusFilter === 'All' ||
        p.status === statusFilter ||
        (statusFilter === 'Pending' && p.status === 'Overdue');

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
            Fee ledger and invoice records for all {payments.length.toLocaleString()} resident students.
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
            {paidCount} accounts settled in full ({payments.length > 0 ? Math.round((paidCount / payments.length) * 100) : 0}%)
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
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Partial Payments</span>
            <div className="p-1.5 rounded-lg bg-[#F6EAD7] text-[#A47745]">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#A47745]">
            {partialCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Partially cleared accounts
          </span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Pending Payments</span>
            <div className="p-1.5 rounded-lg bg-[#F1DDDD] text-[#9A5D64]">
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#9A5D64]">
            {pendingCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Awaiting semester fee clearance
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
              <option value="Partial">Partial ({partialCount})</option>
              <option value="Pending">Pending ({pendingCount})</option>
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
                {paginatedPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FFFAF7] transition-colors">
                    {/* Resident with Initials Avatar */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={p.studentName} size="xs" />
                        <div>
                          <p className="font-semibold text-[#443631]">{p.studentName}</p>
                          <p className="text-[11px] text-[#8D5961] font-mono">{p.studentId}</p>
                        </div>
                      </div>
                    </td>

                    {/* Hostel & Room */}
                    <td className="px-5 py-3.5 text-[#51433E]">
                      <p className="font-medium">{p.hostel || p.block}</p>
                      <p className="text-[10px] text-[#8B7D76]">Room {p.room} (Floor {p.floor || 1})</p>
                    </td>

                    {/* Fee Type & Invoice */}
                    <td className="px-5 py-3.5 text-[#51433E]">
                      <p className="font-medium truncate max-w-[170px]">{p.feeType}</p>
                      <p className="text-[10px] font-mono text-[#8B7D76]">{p.invoiceNumber || p.id}</p>
                    </td>

                    {/* Total Amount */}
                    <td className="px-5 py-3.5 font-bold text-[#443631]">
                      {formatCurrency(p.amount)}
                    </td>

                    {/* Paid / Balance Breakdown */}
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

                    {/* Due Date */}
                    <td className="px-5 py-3.5 text-[#756963]">
                      {formatDate(p.dueDate)}
                    </td>

                    {/* Status Badge */}
                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={p.status} size="xs" />
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => setSelectedPaymentForCheckout(p)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#8D5961] hover:bg-[#7C4D55] rounded-[10px] transition-colors shadow-xs"
                          >
                            Collect
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(p)}
                          className="px-2 py-1 text-[11px] font-medium text-[#756963] bg-[#FAF5F1] hover:bg-[#F5EBE6] rounded-[10px] transition-colors inline-flex items-center gap-1"
                          title="View Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredPayments.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Modals */}
      <PaymentReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
      />

      <MockPaymentGatewayModal
        isOpen={!!selectedPaymentForCheckout}
        onClose={() => setSelectedPaymentForCheckout(null)}
        payment={selectedPaymentForCheckout}
      />
    </div>
  );
};
