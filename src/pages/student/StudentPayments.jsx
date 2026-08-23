import React, { useState } from 'react';
import { CreditCard, CheckCircle2, QrCode } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MockPaymentGatewayModal } from '../../components/payments/MockPaymentGatewayModal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const StudentPayments = () => {
  const { user } = useAuth();
  const { payments } = useHostel();

  const [paymentToPay, setPaymentToPay] = useState(null);

  const studentName = user?.name || 'Rahul Sharma';
  const myPayments = payments.filter(
    (p) => p.studentName === studentName || p.studentId === 'ST1024'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          My Fees & Invoices
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          View hostel semester fees, due dates, and payment status.
        </p>
      </div>

      {/* Invoices List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myPayments.map((p) => (
          <div
            key={p.id}
            className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="font-mono text-xs font-semibold text-[#8D5961]">
                  INVOICE #{p.invoiceNumber || p.id}
                </span>
                <StatusBadge status={p.status} size="xs" />
              </div>

              <h3 className="text-base font-bold font-heading text-[#443631]">
                {p.feeType}
              </h3>
              <p className="text-xs text-[#8B7D76] mt-0.5">Due Date: {formatDate(p.dueDate)}</p>

              <div className="my-4 p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Total Amount</span>
                  <p className="text-xl font-bold font-heading text-[#443631]">
                    {formatCurrency(p.amount)}
                  </p>
                </div>
                {p.status === 'Paid' ? (
                  <div className="flex items-center gap-1 text-[#58775D] text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Paid
                  </div>
                ) : (
                  <span className="text-[#9A5D64] text-xs font-semibold">Pending</span>
                )}
              </div>
            </div>

            {p.status !== 'Paid' && (
              <div className="pt-3 border-t border-[#EEE4DD] flex justify-end">
                <button
                  type="button"
                  onClick={() => setPaymentToPay(p)}
                  className="btn-primary flex items-center gap-1.5 shadow-subtle"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Pay Now</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Payment Gateway Modal */}
      <MockPaymentGatewayModal
        isOpen={!!paymentToPay}
        onClose={() => setPaymentToPay(null)}
        payment={paymentToPay}
      />
    </div>
  );
};

