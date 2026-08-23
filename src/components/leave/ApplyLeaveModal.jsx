import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';

export const ApplyLeaveModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { applyLeaveRequest } = useHostel();

  const [formData, setFormData] = useState({
    from: new Date().toISOString().split('T')[0],
    to: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    destination: 'Home Residence',
    reason: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const d1 = new Date(formData.from);
    const d2 = new Date(formData.to);
    const diffDays = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));

    applyLeaveRequest({
      ...formData,
      studentName: user?.name || 'Rahul Sharma',
      studentId: user?.id || 'ST1024',
      room: 'A-203',
      duration: `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Apply for Outstation Leave"
      subtitle="Submit dates for warden approval & gate pass generation"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Departure Date
            </label>
            <input
              type="date"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.from}
              onChange={(e) => setFormData({ ...formData, from: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Return Date
            </label>
            <input
              type="date"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.to}
              onChange={(e) => setFormData({ ...formData, to: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#443631] mb-1">
            Destination / City
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Home (Jaipur) or Conference (Delhi)"
            className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.destination}
            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#443631] mb-1">
            Reason for Leave
          </label>
          <textarea
            rows={3}
            required
            placeholder="Explain reason for outstation travel..."
            className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary shadow-subtle"
          >
            Submit Application
          </button>
        </div>
      </form>
    </Modal>
  );
};
