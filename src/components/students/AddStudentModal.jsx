import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';
import { isValidEmail, isValidPhone } from '../../utils/validation';

const INITIAL_STUDENT_FORM = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  course: 'Computer Science & Engineering',
  year: '1st Year',
  hostel: 'Rose Hostel',
  room: '101',
  guardianName: '',
  guardianPhone: '',
  guardianRelation: 'Father',
};

export const AddStudentModal = ({ isOpen, onClose }) => {
  const { addStudent, rooms, students } = useHostel();

  const [formData, setFormData] = useState(INITIAL_STUDENT_FORM);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableRooms = rooms.filter(
    (r) => r.hostel === formData.hostel && r.available > 0
  );

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedPhone = formData.phone.trim();
    const trimmedCourse = formData.course.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter the resident full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (students.some((s) => (s.email || '').toLowerCase() === trimmedEmail)) {
      setErrorMsg('A resident with this email address is already enrolled.');
      return;
    }
    if (!isValidPhone(trimmedPhone)) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!formData.gender) {
      setErrorMsg('Please select a gender.');
      return;
    }
    if (trimmedCourse.length < 2) {
      setErrorMsg('Please specify the academic course.');
      return;
    }
    if (formData.guardianPhone.trim() && !isValidPhone(formData.guardianPhone)) {
      setErrorMsg('Please enter a valid 10-digit guardian phone number.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      addStudent({
        ...formData,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        course: trimmedCourse,
        guardianName: formData.guardianName.trim(),
        guardianPhone: formData.guardianPhone.trim(),
        block: formData.hostel,
        status: 'Active',
        feeStatus: 'Pending',
        attendance: 100,
      });
      setFormData(INITIAL_STUDENT_FORM);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Resident"
      subtitle="Enroll a student and assign an available bed"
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
            <label htmlFor="add-student-name" className="block text-xs font-semibold text-[#443631] mb-1">
              Full Name
            </label>
            <input
              id="add-student-name"
              type="text"
              required
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="add-student-email" className="block text-xs font-semibold text-[#443631] mb-1">
              Email Address
            </label>
            <input
              id="add-student-email"
              type="email"
              required
              placeholder="rahul@example.com"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="add-student-phone" className="block text-xs font-semibold text-[#443631] mb-1">
              Phone Number
            </label>
            <input
              id="add-student-phone"
              type="tel"
              required
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="add-student-gender" className="block text-xs font-semibold text-[#443631] mb-1">
              Gender
            </label>
            <select
              id="add-student-gender"
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.gender}
              onChange={(e) => handleFieldChange('gender', e.target.value)}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label htmlFor="add-student-course" className="block text-xs font-semibold text-[#443631] mb-1">
              Academic Course
            </label>
            <input
              id="add-student-course"
              type="text"
              required
              placeholder="e.g. Computer Science & Engineering"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.course}
              onChange={(e) => handleFieldChange('course', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="add-student-year" className="block text-xs font-semibold text-[#443631] mb-1">
              Academic Year
            </label>
            <select
              id="add-student-year"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.year}
              onChange={(e) => handleFieldChange('year', e.target.value)}
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div>
            <label htmlFor="add-student-hostel" className="block text-xs font-semibold text-[#443631] mb-1">
              Hostel Building
            </label>
            <select
              id="add-student-hostel"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.hostel}
              onChange={(e) => {
                const newHostel = e.target.value;
                setFormData((prev) => ({
                  ...prev,
                  hostel: newHostel,
                  room: '',
                }));
              }}
            >
              <option value="Rose Hostel">Rose Hostel</option>
              <option value="Maple Hostel">Maple Hostel</option>
              <option value="Nightingale Hostel">Nightingale Hostel</option>
              <option value="Bloom Hostel">Bloom Hostel</option>
            </select>
          </div>

          <div>
            <label htmlFor="add-student-room" className="block text-xs font-semibold text-[#443631] mb-1">
              Assign Room
            </label>
            <select
              id="add-student-room"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.room}
              onChange={(e) => handleFieldChange('room', e.target.value)}
            >
              <option value="">Select an available room</option>
              {availableRooms.map((r) => (
                <option key={r.id} value={r.roomNumber}>
                  Room {r.roomNumber} (Floor {r.floor} • {r.available} beds free)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="add-student-guardian" className="block text-xs font-semibold text-[#443631] mb-1">
              Parent / Guardian Name
            </label>
            <input
              id="add-student-guardian"
              type="text"
              placeholder="e.g. Sunil Sharma"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.guardianName}
              onChange={(e) => handleFieldChange('guardianName', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="add-student-guardian-phone" className="block text-xs font-semibold text-[#443631] mb-1">
              Guardian Phone
            </label>
            <input
              id="add-student-guardian-phone"
              type="tel"
              placeholder="+91 98765 00001"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.guardianPhone}
              onChange={(e) => handleFieldChange('guardianPhone', e.target.value)}
            />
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
            {isSubmitting ? 'Saving...' : 'Save Resident'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
