import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';

export const AddStaffModal = ({ isOpen, onClose }) => {
  const { addStaff } = useHostel();

  const [formData, setFormData] = useState({
    name: '',
    role: 'Warden (Boys Wing)',
    category: 'Administration',
    phone: '',
    shift: 'General (09:00 AM - 06:00 PM)',
    status: 'Active',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addStaff(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Staff Member"
      subtitle="Register hostel management personnel, warden, or maintenance technician"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Staff Full Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Ramesh Kumar"
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Role / Designation
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Electrician or Assistant Warden"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Department Category
            </label>
            <select
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="Administration">Administration</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Security">Security</option>
              <option value="Dining & Mess">Dining & Mess</option>
              <option value="Housekeeping">Housekeeping</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              placeholder="+91 98765 00000"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Duty Shift
            </label>
            <select
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.shift}
              onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
            >
              <option value="Morning (06:00 AM - 02:00 PM)">Morning (06:00 AM - 02:00 PM)</option>
              <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
              <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
              <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
            </select>
          </div>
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
            className="btn-primary shadow-subtle"
          >
            Save Staff
          </button>
        </div>
      </form>
    </Modal>
  );
};
