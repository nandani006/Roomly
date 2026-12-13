import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Clock,
  CreditCard,
  Info
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProgressBar } from '../../components/common/ProgressBar';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { computeStudentFeeSummary, getPaymentDisplayStatus } from '../../utils/calculations';

export const StudentPayments = () => {
  const { user } = useAuth();
  const { payments } = useHostel();

  const studentId = user?.studentId || user?.id || '';

  const myPayments = useMemo(
    () => payments.filter((p) => p.studentId === studentId),
    [payments, studentId]
  );

  const summary = useMemo(() => computeStudentFeeSummary(myPayments), [myPayments]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Fees & Payment Reminders
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            View total hostel fee, paid installments, pending balance, due-date reminders, and payment history.
          </p>
        </div>

        <StatusBadge status={summary.reminderLabel} size="md" />
      </div>

      {/* Automatic Fee Reminder Banner */}
      {summary.totalPending <= 0 ? (
        <div className="p-4 rounded-[18px] bg-[#E7F1E8] border border-[#D4E6D6] flex items-center gap-3 text-xs text-[#58775D]" role="status">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-bold text-sm">Fully Paid</p>
            <p className="mt-0.5">All hostel and mess fee dues for this academic term have been settled.</p>
          </div>
        </div>
      ) : summary.hasOverdue && summary.nextDuePayment ? (
        <div className="p-4 rounded-[18px] bg-[#F1DDDD] border border-[#EADBD3] flex items-start gap-3 text-xs text-[#9A5D64]" role="alert">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Payment Overdue</p>
            <p className="mt-0.5">
              Pending amount of <strong>{formatCurrency(summary.totalPending)}</strong> had a due date of{' '}
              <strong>{formatDate(summary.nextDueDate)}</strong>. Please contact the Hostel Warden / Accounts Office to update your payment record.
            </p>
          </div>
        </div>
      ) : summary.hasDueSoon && summary.nextDuePayment ? (
        <div className="p-4 rounded-[18px] bg-[#FBF0D9] border border-[#EADBD3] flex items-start gap-3 text-xs text-[#B26B1F]" role="status">
          <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Fee Due Soon</p>
            <p className="mt-0.5">
              {formatCurrency(summary.nextDuePayment.balance)} for <strong>{summary.nextDuePayment.feeType}</strong> is due on{' '}
              <strong>{formatDate(summary.nextDueDate)}</strong>{' '}
              ({summary.nextDueDays === 0 ? 'due today' : `in ${summary.nextDueDays} day${summary.nextDueDays === 1 ? '' : 's'}`}).
              {summary.totalPaid > 0 && ' (Payment Partially Completed)'}
            </p>
          </div>
        </div>
      ) : summary.nextDuePayment ? (
        <div className="p-4 rounded-[18px] bg-[#FAF5F1] border border-[#EEE4DD] flex items-start gap-3 text-xs text-[#51433E]" role="status">
          <Info className="w-5 h-5 text-[#8D5961] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm text-[#443631]">
              {summary.totalPaid > 0 ? 'Upcoming Due Date • Payment Partially Completed' : 'Upcoming Due Date'}
            </p>
            <p className="mt-0.5 text-[#756963]">
              Remaining balance of <strong className="text-[#443631]">{formatCurrency(summary.totalPending)}</strong> is due on{' '}
              <strong className="text-[#8D5961]">{formatDate(summary.nextDueDate)}</strong>
              {summary.nextDueDays !== null ? ` (${summary.nextDueDays} days remaining)` : ''}.
            </p>
          </div>
        </div>
      ) : null}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Total Hostel Fee</span>
          <p className="text-2xl font-bold font-heading text-[#443631]">
            {formatCurrency(summary.totalFee)}
          </p>
          <span className="text-[11px] text-[#756963] block">{myPayments.length} fee invoice(s)</span>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Amount Already Paid</span>
          <p className="text-2xl font-bold font-heading text-[#58775D]">
            {formatCurrency(summary.totalPaid)}
          </p>
          <span className="text-[11px] text-[#756963] block">
            {summary.totalFee > 0 ? Math.round((summary.totalPaid / summary.totalFee) * 100) : 100}% settled
          </span>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Pending Fee</span>
          <p className={`text-2xl font-bold font-heading ${summary.totalPending > 0 ? 'text-[#9A5D64]' : 'text-[#58775D]'}`}>
            {formatCurrency(summary.totalPending)}
          </p>
          <span className="text-[11px] text-[#756963] block">
            {summary.totalPending === 0 ? 'Fully Paid' : 'Outstanding balance'}
          </span>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Next Fee Due Date</span>
          <p className="text-xl font-bold font-heading text-[#443631] flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#8D5961]" />
            <span>{summary.nextDueDate ? formatDate(summary.nextDueDate) : 'No Dues'}</span>
          </p>
          <span className="text-[11px] text-[#756963] block">
            Status: {summary.reminderLabel}
          </span>
        </div>
      </div>

      {/* Invoices List */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold font-heading text-[#443631]">Fee Breakdown & Invoices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myPayments.map((p) => {
            const displayStatus = getPaymentDisplayStatus(p);
            const paid = p.amountPaid !== undefined ? p.amountPaid : (p.status === 'Paid' ? p.amount : 0);
            const balance = p.balance !== undefined ? p.balance : Math.max(0, p.amount - paid);

            return (
              <div
                key={p.id}
                className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="font-mono text-xs font-semibold text-[#8D5961]">
                      INVOICE #{p.invoiceNumber || p.id}
                    </span>
                    <StatusBadge status={displayStatus} size="xs" />
                  </div>

                  <h3 className="text-base font-bold font-heading text-[#443631]">
                    {p.feeType}
                  </h3>
                  <p className="text-xs text-[#8B7D76] mt-0.5">
                    Due Date: <strong className="text-[#443631]">{formatDate(p.dueDate)}</strong>
                  </p>

                  <div className="my-4 p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Total</span>
                        <p className="text-sm font-bold text-[#443631]">{formatCurrency(p.amount)}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Paid</span>
                        <p className="text-sm font-bold text-[#58775D]">{formatCurrency(paid)}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Pending</span>
                        <p className="text-sm font-bold text-[#9A5D64]">{formatCurrency(balance)}</p>
                      </div>
                    </div>

                    <ProgressBar
                      value={paid}
                      max={p.amount || 1}
                      size="sm"
                      colorClass={balance === 0 ? 'bg-[#58775D]' : 'bg-[#8D5961]'}
                      showLabel
                      labelPrefix="Payment Progress"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#8B7D76]">
                    Last updated: {p.paymentDate ? formatDate(p.paymentDate) : 'Awaiting payment'}
                  </span>

                  {balance === 0 ? (
                    <span className="flex items-center gap-1 text-[#58775D] text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Fully Paid
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#8B7D76]">
                      Managed by Warden Office
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment History Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        <div className="p-5 border-b border-[#EEE4DD] flex items-center justify-between bg-[#FAF5F1]">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#8D5961]" />
            <h3 className="text-sm font-bold font-heading text-[#443631]">
              Payment History ({summary.paymentHistory.length})
            </h3>
          </div>
          <span className="text-xs text-[#8B7D76]">Verified hostel ledger entries</span>
        </div>

        {summary.paymentHistory.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8B7D76]">
            No fee transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px]">
                <tr>
                  <th className="px-5 py-3">Reference ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Fee Head</th>
                  <th className="px-5 py-3">Recorded Mode</th>
                  <th className="px-5 py-3">Note</th>
                  <th className="px-5 py-3 text-right">Amount Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4DD]/60">
                {summary.paymentHistory.map((txn, idx) => (
                  <tr key={`${txn.id}-${idx}`} className="hover:bg-[#FFFAF7]">
                    <td className="px-5 py-3.5 font-mono text-[#8D5961] font-semibold">{txn.id}</td>
                    <td className="px-5 py-3.5 text-[#51433E]">{formatDate(txn.date)}</td>
                    <td className="px-5 py-3.5 font-medium text-[#443631]">{txn.feeType}</td>
                    <td className="px-5 py-3.5 text-[#756963]">{txn.method}</td>
                    <td className="px-5 py-3.5 text-[#8B7D76]">{txn.note}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-[#58775D]">
                      {formatCurrency(txn.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

