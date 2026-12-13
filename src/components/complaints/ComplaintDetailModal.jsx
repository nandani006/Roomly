import React, { useState, useEffect } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';

export const ComplaintDetailModal = ({ isOpen, onClose, complaint }) => {
  const { updateComplaintStatus } = useHostel();
  const { role } = useAuth();
  const isStudent = role === 'student';

  const [assignedStaff, setAssignedStaff] = useState('Ramesh Kumar (HVAC & Electrician)');
  const [resolutionNotes, setResolutionNotes] = useState('');

  useEffect(() => {
    if (complaint) {
      setAssignedStaff(complaint.assignedStaff || 'Ramesh Kumar (HVAC & Electrician)');
      setResolutionNotes(complaint.resolutionNotes || '');
    }
  }, [complaint]);

  if (!complaint) return null;

  const handleStatusChange = (newStatus) => {
    updateComplaintStatus(complaint.id, newStatus, assignedStaff, resolutionNotes);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={complaint.title}
      subtitle={`Ticket #${complaint.id} • ${complaint.hostel || 'Rose Hostel'} Room ${complaint.room}`}
      size="md"
    >
      <div className="space-y-4 text-xs">
        {/* Status Pills */}
        <div className="flex items-center gap-2">
          <StatusBadge status={complaint.status} size="sm" />
          <StatusBadge status={complaint.priority} size="sm" />
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF5F1] text-[#756963] font-medium border border-[#EEE4DD]">
            {complaint.category}
          </span>
        </div>

        {/* Description Box */}
        <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7D76]">
            Issue Description
          </span>
          <p className="text-xs text-[#51433E] leading-relaxed">
            {complaint.description}
          </p>
        </div>

        {/* Metadata Details */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[#8B7D76] block text-[10px] font-semibold uppercase">Reported By</span>
            <span className="font-semibold text-[#443631]">{complaint.studentName}</span>
          </div>
          <div>
            <span className="text-[#8B7D76] block text-[10px] font-semibold uppercase">Location</span>
            <span className="font-semibold text-[#443631]">{complaint.hostel || 'Rose Hostel'} · Room {complaint.room}</span>
          </div>
          <div>
            <span className="text-[#8B7D76] block text-[10px] font-semibold uppercase">Date Filed</span>
            <span className="font-semibold text-[#443631]">{complaint.createdDate}</span>
          </div>
          <div>
            <span className="text-[#8B7D76] block text-[10px] font-semibold uppercase">Assigned Technician</span>
            <span className="font-semibold text-[#8D5961]">{complaint.assignedStaff || assignedStaff || 'Unassigned'}</span>
          </div>
        </div>

        {/* Action Controls for Warden */}
        {!isStudent && (
          <div className="pt-4 border-t border-[#EEE4DD] space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#443631] mb-1">
                Assign Maintenance Personnel
              </label>
              <select
                className="w-full px-3 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
              >
                <option value="Ramesh Kumar (HVAC & Electrician)">Ramesh Kumar (HVAC & Electrician)</option>
                <option value="Manoj Singh (Senior Plumber)">Manoj Singh (Senior Plumber)</option>
                <option value="Deepak Verma (Carpentry Lead)">Deepak Verma (Carpentry Lead)</option>
                <option value="Suresh Rao (IT Network Admin)">Suresh Rao (IT Network Admin)</option>
                <option value="Santosh Yadav (Housekeeping)">Santosh Yadav (Housekeeping)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#443631] mb-2">
                Update Status & Notify Resident
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleStatusChange('Open')}
                  className={`py-2 px-3 rounded-[11px] text-xs font-semibold border transition-all ${
                    complaint.status === 'Open'
                      ? 'border-[#8D5961] bg-[#F5EBE6] text-[#8D5961]'
                      : 'border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6]'
                  }`}
                >
                  Open
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange('In Progress')}
                  className={`py-2 px-3 rounded-[11px] text-xs font-semibold border transition-all ${
                    complaint.status === 'In Progress'
                      ? 'border-[#A47745] bg-[#F6EAD7] text-[#A47745]'
                      : 'border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] hover:bg-[#F6EAD7]'
                  }`}
                >
                  In Progress
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange('Resolved')}
                  className={`py-2 px-3 rounded-[11px] text-xs font-semibold border transition-all ${
                    complaint.status === 'Resolved'
                      ? 'border-[#58775D] bg-[#E7F1E8] text-[#58775D]'
                      : 'border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] hover:bg-[#E7F1E8]'
                  }`}
                >
                  Resolved
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
