import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';
import { CreditCard, QrCode, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const MockPaymentGatewayModal = ({ isOpen, onClose, payment }) => {
  const { markPaymentPaid } = useHostel();
  const [method, setMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!payment) return null;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      markPaymentPaid(payment.id);
      setIsProcessing(false);
      onClose();
    }, 1200);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Secure Fee Checkout"
      subtitle={`Payment for ${payment.feeType} — ${payment.studentName}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Total Payable</span>
          <p className="text-2xl font-bold font-heading text-[#443631] mt-0.5">
            {formatCurrency(payment.amount)}
          </p>
        </div>

        {/* Method selector */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMethod('upi')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
              method === 'upi'
                ? 'border-[#8D5961] bg-[#F5EBE6] text-[#8D5961] font-semibold'
                : 'border-[#EEE4DD] bg-[#FAF5F1] text-[#756963]'
            }`}
          >
            <QrCode className="w-5 h-5" />
            <span>UPI / QR Scan</span>
          </button>

          <button
            type="button"
            onClick={() => setMethod('card')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
              method === 'card'
                ? 'border-[#8D5961] bg-[#F5EBE6] text-[#8D5961] font-semibold'
                : 'border-[#EEE4DD] bg-[#FAF5F1] text-[#756963]'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span>Debit / Credit Card</span>
          </button>
        </div>

        {method === 'upi' ? (
          <div className="p-4 rounded-xl border border-[#EEE4DD] text-center space-y-2">
            <div className="w-28 h-28 bg-white border border-[#EEE4DD] rounded-xl mx-auto flex items-center justify-center p-2">
              {/* Dummy QR Code */}
              <div className="w-full h-full border-2 border-[#8D5961] border-dashed rounded-lg flex items-center justify-center text-[10px] text-[#8D5961] font-mono">
                ROOM-UPI-QR
              </div>
            </div>
            <p className="text-[11px] text-[#8B7D76]">Scan with Google Pay, PhonePe or Paytm</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <input
              type="text"
              placeholder="Card Number (4532 •••• •••• 8821)"
              defaultValue="4532 8812 9021 8821"
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] font-mono"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="MM/YY"
                defaultValue="12/28"
                className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E]"
              />
              <input
                type="password"
                placeholder="CVV"
                defaultValue="342"
                className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] font-mono"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] text-[#8B7D76] justify-center pt-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#58775D]" />
          <span>256-Bit Encrypted Hostel Payment Gateway</span>
        </div>

        <div className="pt-3 border-t border-[#EEE4DD] flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handlePay}
            className="btn-primary shadow-subtle flex items-center gap-1.5"
          >
            {isProcessing ? (
              <span>Confirming Payment...</span>
            ) : (
              <span>Pay {formatCurrency(payment.amount)}</span>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
