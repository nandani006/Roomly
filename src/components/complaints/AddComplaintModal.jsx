import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES } from '../../data/complaints';

const INITIAL_COMPLAINT = {
  title: '',
  description: '',
  category: 'AC / Fan',
  priority: 'High',
};

export const AddComplaintModal = ({ isOpen, onClose }) => {
  const { user, role } = useAuth();
  const { students, addComplaint } = useHostel();

  const studentId = user?.studentId || user?.id || '';
  const liveStudent =
    role === 'student'
      ? students.find((s) => s.id === studentId) || user
      : user;

  const hasRoom = Boolean(liveStudent?.room);
  const studentHostel = hasRoom ? (liveStudent?.hostel || 'Hostel') : 'Hostel Campus';
  const studentFloor = liveStudent?.floor || 1;
  const studentRoom = hasRoom ? String(liveStudent.room) : 'Not Allocated';
  const roomDisplay = hasRoom
    ? `${studentHostel} · Floor ${studentFloor} · Room ${studentRoom}`
    : 'Room Not Allocated (General / Common Area)';

  const [formData, setFormData] = useState(INITIAL_COMPLAINT);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = formData.title.trim();
    const trimmedDesc = formData.description.trim();

    if (trimmedTitle.length < 4) {
      setErrorMsg('Please enter an issue title (at least 4 characters).');
      return;
    }
    if (trimmedDesc.length < 10) {
      setErrorMsg('Please describe the problem in at least 10 characters.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      addComplaint({
        ...formData,
        title: trimmedTitle,
        description: trimmedDesc,
        studentName: liveStudent?.name || user?.name || 'Resident',
        studentId: role === 'student' ? studentId : (user?.id || 'WRD'),
        hostel: studentHostel,
        floor: studentFloor,
        room: studentRoom,
      });

      setFormData(INITIAL_COMPLAINT);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report an Issue"
      subtitle="Submit a maintenance or room repair ticket"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] font-medium border border-[#EAD9D5]" role="alert">
            {errorMsg}
          </div>
        )}

        {/* Assigned Room (Auto-filled) */}
        <div>
          <label htmlFor="complaint-room" className="block font-semibold text-[#443631] mb-1">
            Room Location (Auto-detected)
          </label>
          <input
            id="complaint-room"
            type="text"
            disabled
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] font-medium cursor-not-allowed"
            value={roomDisplay}
          />
        </div>

        {/* Issue Title */}
        <div>
          <label htmlFor="complaint-title" className="block font-semibold text-[#443631] mb-1">
            Issue Title
          </label>
          <input
            id="complaint-title"
            type="text"
            required
            placeholder="e.g. AC not working"
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Category */}
          <div>
            <label htmlFor="complaint-category" className="block font-semibold text-[#443631] mb-1">
              Category
            </label>
            <select
              id="complaint-category"
              className="w-full px-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.category}
              onChange={(e) => handleFieldChange('category', e.target.value)}
            >
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label htmlFor="complaint-priority" className="block font-semibold text-[#443631] mb-1">
              Priority
            </label>
            <select
              id="complaint-priority"
              className="w-full px-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.priority}
              onChange={(e) => handleFieldChange('priority', e.target.value)}
            >
              {COMPLAINT_PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>{pri}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Detailed Description */}
        <div>
          <label htmlFor="complaint-description" className="block font-semibold text-[#443631] mb-1">
            Description
          </label>
          <textarea
            id="complaint-description"
            rows={3}
            required
            placeholder="Explain what is wrong (e.g. AC is not cooling properly since last night)..."
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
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
            disabled={isSubmitting}
            className="btn-primary shadow-subtle disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Issue'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
