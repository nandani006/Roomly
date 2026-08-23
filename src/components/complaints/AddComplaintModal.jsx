import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES } from '../../data/complaints';

export const AddComplaintModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { addComplaint } = useHostel();

  const studentHostel = user?.hostel || 'Rose Hostel';
  const studentFloor = user?.floor || 2;
  const studentRoom = user?.room || '203';
  const roomDisplay = `${studentHostel} · Floor ${studentFloor} · Room ${studentRoom}`;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'AC / Fan',
    priority: 'High',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addComplaint({
      ...formData,
      studentName: user?.name || 'Rahul Sharma',
      studentId: user?.studentId || user?.id || 'ST1024',
      hostel: studentHostel,
      floor: studentFloor,
      room: studentRoom,
    });

    setFormData({
      title: '',
      description: '',
      category: 'AC / Fan',
      priority: 'High',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report an Issue"
      subtitle="Submit a maintenance or room repair ticket"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Assigned Room (Auto-filled) */}
        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Room Location (Auto-detected)
          </label>
          <input
            type="text"
            disabled
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] font-medium cursor-not-allowed"
            value={roomDisplay}
          />
        </div>

        {/* Issue Title */}
        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Issue Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. AC not working"
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Category */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Category
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Priority
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              {COMPLAINT_PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>{pri}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Detailed Description */}
        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Description
          </label>
          <textarea
            rows={3}
            required
            placeholder="Explain what is wrong (e.g. AC is not cooling properly since last night)..."
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary shadow-subtle"
          >
            Submit Issue
          </button>
        </div>
      </form>
    </Modal>
  );
};
