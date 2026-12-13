import React, { useState, useEffect } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';
import { isValidEmail, isValidPhone } from '../../utils/validation';

export const EditStudentModal = ({ isOpen, onClose, student }) => {
  const { updateStudent } = useHostel();

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    course: '',
    year: '',
    block: '',
    room: '',
    status: 'Active',
    feeStatus: 'Paid',
    guardianName: '',
    guardianPhone: '',
  });

  useEffect(() => {
    if (student && isOpen) {
      setFormData({
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        gender: student.gender || 'Male',
        course: student.course || '',
        year: student.year || '1st Year',
        hostel: student.hostel || student.block || 'Rose Hostel',
        block: student.hostel || student.block || 'Rose Hostel',
        room: student.room || '',
        status: student.status || 'Active',
        feeStatus: student.feeStatus || 'Paid',
        guardianName: student.guardianName || '',
        guardianPhone: student.guardianPhone || '',
      });
      setErrorMsg('');
      setIsSubmitting(false);
    }
  }, [student, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (formData.name.trim().length < 2) {
      setErrorMsg('Please enter a valid full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(formData.email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(formData.phone)) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }
    if (formData.course.trim().length < 2) {
      setErrorMsg('Please enter the resident course.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      if (student) {
        updateStudent(student.id, {
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          course: formData.course.trim(),
        });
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
      title={`Edit Resident — ${student?.name}`}
      subtitle="Update resident records, gender, and status"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] text-xs font-medium border border-[#EAD9D5]" role="alert">
            {errorMsg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Gender
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Course
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.course}
              onChange={(e) => setFormData({ ...formData, course: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Academic Year
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Fee Status
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.feeStatus}
              onChange={(e) => setFormData({ ...formData, feeStatus: e.target.value })}
            >
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Status
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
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
            disabled={isSubmitting}
            className="btn-primary shadow-subtle disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
