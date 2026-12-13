import React, { useState, useEffect } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { Avatar } from '../common/Avatar';
import { formatDate, formatTime12h } from '../../utils/formatters';
import { Printer, Clock, MapPin, Phone } from 'lucide-react';

export const LeaveDetailModal = ({ isOpen, onClose, request }) => {
  const { approveLeaveRequest, rejectLeaveRequest } = useHostel();
  const { role } = useAuth();
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    setRemarks(request?.wardenRemarks || '');
  }, [request]);

  if (!request) return null;

  const canReview = role !== 'student' && request.status === 'Pending';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Gatepass — ${request.studentName}`}
      subtitle={`Application #${request.id} • ${request.hostel || 'Rose Hostel'} Room ${request.room}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={request.studentName} size="md" />
            <div>
              <p className="font-semibold text-[#443631] text-sm">{request.studentName}</p>
              <p className="text-[11px] text-[#8B7D76] font-mono">
                {request.studentId} • Room {request.room} {request.course ? `• ${request.course}` : ''}
              </p>
            </div>
          </div>
          <StatusBadge status={request.status} size="sm" />
        </div>

        <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#8B7D76] block">Departure</span>
              <span className="font-bold text-[#443631] flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-[#8D5961]" />
                {formatDate(request.from)}{request.departureTime ? ` · ${formatTime12h(request.departureTime)}` : ''}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-[#8B7D76] block">Expected Return</span>
              <span className="font-bold text-[#443631] flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-[#58775D]" />
                {formatDate(request.to)}{request.returnTime ? ` · ${formatTime12h(request.returnTime)}` : ''}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#EEE4DD] flex flex-wrap justify-between gap-2 text-xs">
            <span className="text-[#8B7D76] inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#8D5961]" />
              Destination: <strong className="text-[#443631]">{request.destination || 'Home Residence'}</strong>
            </span>
            <span className="text-[#8D5961] font-semibold">Duration: {request.duration}</span>
          </div>

          {request.emergencyContact && (
            <div className="text-[11px] text-[#756963] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#8D5961]" />
              <span>Emergency Contact: <strong className="text-[#443631]">{request.emergencyContact}</strong></span>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7D76]">
            Reason for Leaving
          </span>
          <p className="text-xs text-[#51433E] p-3 rounded-xl bg-white border border-[#EEE4DD] leading-relaxed">
            "{request.reason}"
          </p>
        </div>

        {request.wardenRemarks && request.status !== 'Pending' && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7D76]">
              Warden Remarks {request.reviewedBy ? `(${request.reviewedBy})` : ''}
            </span>
            <p className="text-xs text-[#51433E] p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              {request.wardenRemarks}
            </p>
          </div>
        )}

        {canReview && (
          <div className="space-y-1.5">
            <label htmlFor="warden-remarks" className="text-[10px] font-bold uppercase tracking-wider text-[#8B7D76] block">
              Warden Remarks (Optional)
            </label>
            <input
              id="warden-remarks"
              type="text"
              placeholder="e.g. Parent consent verified, return before curfew"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
        )}

        {/* Action buttons */}
        <div className="pt-4 border-t border-[#EEE4DD] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-[11px] text-xs font-semibold text-[#756963] bg-[#FAF5F1] hover:bg-[#F5EBE6] flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>

          {canReview && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  rejectLeaveRequest(request.id, remarks || 'Request declined by warden.');
                  onClose();
                }}
                className="px-3 py-1.5 rounded-[11px] text-xs font-semibold text-[#9A5D64] bg-[#F1DDDD] hover:bg-[#EAD9D5] transition-colors"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  approveLeaveRequest(request.id, remarks || 'Approved by Hostel Warden');
                  onClose();
                }}
                className="btn-primary shadow-subtle"
              >
                Approve Gatepass
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
