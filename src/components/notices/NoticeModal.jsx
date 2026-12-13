import React, { useState, useEffect } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';

export const NoticeModal = ({ isOpen, onClose, noticeToEdit }) => {
  const { addNotice, updateNotice } = useHostel();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    priority: 'Normal',
    audience: 'Everyone',
    isPinned: false,
  });

  // New: validation error messages
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (noticeToEdit) {
      setFormData({
        title: noticeToEdit.title || '',
        description: noticeToEdit.description || '',
        category: noticeToEdit.category || 'General',
        priority: noticeToEdit.priority || 'Normal',
        audience: noticeToEdit.audience || 'Everyone',
        isPinned: noticeToEdit.isPinned || false,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'General',
        priority: 'Normal',
        audience: 'Everyone',
        isPinned: false,
      });
    }
    setErrors({});
    setIsSubmitting(false);
  }, [noticeToEdit, isOpen]);

  // Simple validation rules - returns an object of errors
  const validate = () => {
    const newErrors = {};
    if (formData.title.trim().length < 5) {
      newErrors.title = 'Title must be at least 5 characters.';
    }
    if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters.';
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const newErrors = validate();
    setErrors(newErrors);
    // Stop here if there is any error
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const sanitizedPayload = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
      };
      if (noticeToEdit) {
        updateNotice(noticeToEdit.id, sanitizedPayload);
      } else {
        addNotice(sanitizedPayload);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={noticeToEdit ? 'Edit Notice' : 'Publish Notice'}
      subtitle="Broadcast announcements across notice boards & student portal"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
        <div>
          <label htmlFor="notice-title" className="block font-semibold text-[#443631] mb-1">
            Notice Title
          </label>
          <input
            id="notice-title"
            type="text"
            required
            placeholder="e.g. Hostel Inspection this Friday"
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.title}
            onChange={(e) => {
              setFormData({ ...formData, title: e.target.value });
              if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
            }}
          />
          {errors.title && <p className="text-[11px] text-[#9A5D64] mt-1" role="alert">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Category
            </label>
            <select
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="General">General</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Dining">Dining</option>
              <option value="Curfew">Curfew</option>
              <option value="Emergency">Emergency</option>
              <option value="Inspection">Inspection</option>
              <option value="Finance">Finance</option>
              <option value="Sports">Sports</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Priority
            </label>
            <select
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Audience
            </label>
            <select
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.audience}
              onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
            >
              <option value="Everyone">Everyone</option>
              <option value="Students">Residents Only</option>
              <option value="Rose Hostel">Rose Hostel Only</option>
              <option value="Maple Hostel">Maple Hostel Only</option>
              <option value="Nightingale Hostel">Nightingale Hostel Only</option>
              <option value="Bloom Hostel">Bloom Hostel Only</option>
              <option value="Staff">Staff Only</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="notice-description" className="block font-semibold text-[#443631] mb-1">
            Notice Content / Description
          </label>
          <textarea
            id="notice-description"
            rows={3}
            required
            placeholder="Write announcement details..."
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.description}
            onChange={(e) => {
              setFormData({ ...formData, description: e.target.value });
              if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
            }}
          />
          <div className="flex justify-between mt-1">
            <span className="text-[11px] text-[#9A5D64]" role={errors.description ? 'alert' : undefined}>{errors.description}</span>
            <span className="text-[11px] text-[#8B7D76]">{formData.description.length} characters</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isPinned"
            checked={formData.isPinned}
            onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
            className="rounded text-[#8D5961] focus:ring-[#8D5961]"
          />
          <label htmlFor="isPinned" className="text-xs text-[#443631] cursor-pointer font-medium">
            Pin to top of notice board
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary shadow-subtle disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : noticeToEdit ? 'Update Notice' : 'Publish Notice'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
