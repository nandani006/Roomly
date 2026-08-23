import React from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { Avatar } from '../common/Avatar';
import { formatDate } from '../../utils/formatters';
import { CheckCircle2, XCircle, Printer } from 'lucide-react';

export const LeaveDetailModal = ({ isOpen, onClose, request }) => {
  const { approveLeaveRequest, rejectLeaveRequest } = useHostel();

  if (!request) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Gate Pass — ${request.studentName}`}
      subtitle={`Application #${request.id} • Room ${request.room}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={request.studentName} size="md" />
            <div>
              <p className="font-semibold text-[#443631] text-sm">{request.studentName}</p>
              <p className="text-[11px] text-[#8B7D76] font-mono">{request.studentId} • Room {request.room}</p>
            </div>
          </div>
          <StatusBadge status={request.status} size="sm" />
        </div>

        <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#8B7D76]">Leave Duration:</span>
            <span className="font-bold text-[#443631]">
              {formatDate(request.from)} → {formatDate(request.to)} ({request.duration})
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-[#8B7D76]">Travel Destination:</span>
            <span className="font-semibold text-[#8D5961]">
              {request.destination || 'Home Residence'}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7D76]">
            Reason for Travel
          </span>
          <p className="text-xs text-[#51433E] p-3 rounded-xl bg-white border border-[#EEE4DD] leading-relaxed">
            "{request.reason}"
          </p>
        </div>

        {/* Action buttons */}
        <div className="pt-4 border-t border-[#EEE4DD] flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-[11px] text-xs font-semibold text-[#756963] bg-[#FAF5F1] hover:bg-[#F5EBE6] flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>

          {request.status === 'Pending' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  rejectLeaveRequest(request.id);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-[11px] text-xs font-semibold text-[#9A5D64] bg-[#F1DDDD] hover:bg-[#EAD9D5] transition-colors"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => {
                  approveLeaveRequest(request.id);
                  onClose();
                }}
                className="btn-primary shadow-subtle"
              >
                Approve Pass
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
