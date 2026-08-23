import React from 'react';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { Printer } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const PaymentReceiptModal = ({ isOpen, onClose, payment }) => {
  if (!payment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Fee Receipt"
      subtitle={`Receipt #${payment.invoiceNumber || payment.id}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-2xl bg-[#FAF5F1] border border-[#EEE4DD] text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#8D5961] tracking-wider">
            Roomly Hostel Living
          </span>
          <h3 className="text-xl font-bold font-heading text-[#443631]">
            {formatCurrency(payment.amount)}
          </h3>
          <StatusBadge status={payment.status} size="xs" />
        </div>

        <div className="space-y-2 border-t border-b border-[#EEE4DD] py-3">
          <div className="flex justify-between">
            <span className="text-[#8B7D76]">Resident:</span>
            <span className="font-semibold text-[#443631]">{payment.studentName} ({payment.studentId})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8B7D76]">Room & Block:</span>
            <span className="font-medium text-[#443631]">Room {payment.room} • {payment.block}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8B7D76]">Fee Category:</span>
            <span className="font-medium text-[#443631]">{payment.feeType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8B7D76]">Due Date:</span>
            <span className="font-medium text-[#443631]">{formatDate(payment.dueDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8B7D76]">Payment Date:</span>
            <span className="font-medium text-[#443631]">{payment.paymentDate ? formatDate(payment.paymentDate) : 'Pending'}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary flex items-center gap-1.5 shadow-subtle"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
