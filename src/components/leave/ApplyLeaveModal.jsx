import React, { useState, useEffect, useRef } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { getLocalTodayIso, getLocalRelativeIso, parseLocalDate } from '../../utils/formatters';
import { countDigits } from '../../utils/validation';

const buildLocalDateTime = (dateStr, timeStr = '00:00') => {
  const base = parseLocalDate(dateStr);
  if (!base) return null;
  const [hh, mm] = String(timeStr || '00:00').split(':').map((v) => parseInt(v, 10) || 0);
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), hh, mm, 0, 0);
};

const formatDurationLabel = (fromDate, fromTime, toDate, toTime) => {
  const start = buildLocalDateTime(fromDate, fromTime || '09:00');
  const end = buildLocalDateTime(toDate, toTime || '19:00');
  if (!start || !end) return '1 day';
  const diffMinutes = Math.max(1, Math.round((end - start) / (1000 * 60)));
  if (diffMinutes < 24 * 60) {
    const hours = Math.max(1, Math.round(diffMinutes / 60));
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  const diffDays = Math.max(1, Math.ceil(diffMinutes / (60 * 24)));
  return `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
};

export const ApplyLeaveModal = ({ isOpen, onClose, leaveToEdit = null }) => {
  const { user, role } = useAuth();
  const { students, addLeaveRequest, updateLeaveRequest } = useHostel();

  const isEditMode = Boolean(leaveToEdit && leaveToEdit.status === 'Pending');
  const todayIso = getLocalTodayIso();

  const liveStudent =
    role === 'student'
      ? students.find((s) => s.id === (user?.studentId || user?.id)) || user
      : null;

  const [selectedStudentId, setSelectedStudentId] = useState(
    user?.studentId || students[0]?.id || ''
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    from: todayIso,
    departureTime: '09:00',
    to: getLocalRelativeIso(2),
    returnTime: '19:00',
    destination: '',
    emergencyContact: '',
    reason: '',
  });

  const initializedKeyRef = useRef('');

  // Initialize form state ONLY when modal opens or switches between create / edit record
  useEffect(() => {
    if (!isOpen) {
      initializedKeyRef.current = '';
      return;
    }

    const initKey = isEditMode ? `edit-${leaveToEdit.id}` : 'create-new';
    if (initializedKeyRef.current === initKey) return;
    initializedKeyRef.current = initKey;

    if (isEditMode) {
      setFormData({
        from: leaveToEdit.from || todayIso,
        departureTime: leaveToEdit.departureTime || '09:00',
        to: leaveToEdit.to || todayIso,
        returnTime: leaveToEdit.returnTime || '19:00',
        destination: leaveToEdit.destination || '',
        emergencyContact: leaveToEdit.emergencyContact || '',
        reason: leaveToEdit.reason || '',
      });
      setErrorMsg('');
      return;
    }

    const target =
      role === 'student'
        ? liveStudent
        : students.find((s) => s.id === selectedStudentId) || students[0];

    const contactText = target?.guardianPhone
      ? `${target.guardianPhone}${target.guardianName ? ` (${target.guardianRelation || 'Guardian'} - ${target.guardianName})` : ''}`
      : '';

    setFormData({
      from: getLocalTodayIso(),
      departureTime: '09:00',
      to: getLocalRelativeIso(2),
      returnTime: '19:00',
      destination: '',
      emergencyContact: contactText,
      reason: '',
    });
    setErrorMsg('');
  }, [isOpen, isEditMode, leaveToEdit, role, liveStudent, selectedStudentId, students, todayIso]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // If user moves departure date past return date, keep return date aligned cleanly
      if (field === 'from' && updated.to && value && updated.to < value) {
        updated.to = value;
      }
      return updated;
    });
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    const currentTodayIso = getLocalTodayIso();

    if (!formData.from || !formData.departureTime || !formData.to || !formData.returnTime) {
      setErrorMsg('Please select departure date, departure time, return date, and return time.');
      return;
    }

    if (formData.from < currentTodayIso) {
      setErrorMsg('Departure date cannot be in the past.');
      return;
    }

    if (formData.to < formData.from) {
      setErrorMsg('Return date cannot be before departure date.');
      return;
    }

    if (formData.to === formData.from && formData.returnTime <= formData.departureTime) {
      setErrorMsg('Return time must be later than departure time when both dates are the same.');
      return;
    }

    if (!formData.destination.trim()) {
      setErrorMsg('Please enter your destination or city.');
      return;
    }

    if (countDigits(formData.emergencyContact) < 10) {
      setErrorMsg('Please provide a valid 10-digit parent or emergency contact number.');
      return;
    }

    if (formData.reason.trim().length < 5) {
      setErrorMsg('Please provide a clear reason for leaving (at least 5 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const duration = formatDurationLabel(
        formData.from,
        formData.departureTime,
        formData.to,
        formData.returnTime
      );

      if (isEditMode) {
        updateLeaveRequest(leaveToEdit.id, {
          from: formData.from,
          departureTime: formData.departureTime,
          to: formData.to,
          returnTime: formData.returnTime,
          destination: formData.destination.trim(),
          emergencyContact: formData.emergencyContact.trim(),
          reason: formData.reason.trim(),
          duration,
        });
        onClose();
        return;
      }

      const applicant =
        role === 'student'
          ? liveStudent
          : students.find((s) => s.id === selectedStudentId) || students[0];

      addLeaveRequest({
        from: formData.from,
        departureTime: formData.departureTime,
        to: formData.to,
        returnTime: formData.returnTime,
        destination: formData.destination.trim(),
        emergencyContact: formData.emergencyContact.trim(),
        reason: formData.reason.trim(),
        studentName: applicant?.name || user?.name || 'Resident',
        studentId: applicant?.studentId || applicant?.id || '',
        hostel: applicant?.hostel || applicant?.block || 'Room Not Allocated',
        block: applicant?.hostel || applicant?.block || 'Room Not Allocated',
        floor: applicant?.floor || '--',
        room: applicant?.room ? String(applicant.room) : 'Not Allocated',
        course: applicant?.course || 'Undergraduate Resident',
        duration,
      });

      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? `Edit Gatepass #${leaveToEdit.id}` : 'Apply for Outstation Gatepass'}
      subtitle={
        isEditMode
          ? 'Update pending gatepass dates, times, or travel details'
          : 'Submit departure and return details for warden review'
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] font-medium border border-[#EAD9D5]" role="alert">
            {errorMsg}
          </div>
        )}

        {role !== 'student' && !isEditMode && (
          <div>
            <label htmlFor="leave-student" className="block font-semibold text-[#443631] mb-1">
              Select Resident
            </label>
            <select
              id="leave-student"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {students.slice(0, 40).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id}) — {s.hostel} Room {s.room}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="leave-from-date" className="block font-semibold text-[#443631] mb-1">
              Departure Date
            </label>
            <input
              id="leave-from-date"
              type="date"
              required
              min={todayIso}
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.from}
              onChange={(e) => handleFieldChange('from', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="leave-from-time" className="block font-semibold text-[#443631] mb-1">
              Departure Time
            </label>
            <input
              id="leave-from-time"
              type="time"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.departureTime}
              onChange={(e) => handleFieldChange('departureTime', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="leave-to-date" className="block font-semibold text-[#443631] mb-1">
              Expected Return Date
            </label>
            <input
              id="leave-to-date"
              type="date"
              required
              min={formData.from || todayIso}
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.to}
              onChange={(e) => handleFieldChange('to', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="leave-to-time" className="block font-semibold text-[#443631] mb-1">
              Expected Return Time
            </label>
            <input
              id="leave-to-time"
              type="time"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.returnTime}
              onChange={(e) => handleFieldChange('returnTime', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="leave-destination" className="block font-semibold text-[#443631] mb-1">
              Destination / City
            </label>
            <input
              id="leave-destination"
              type="text"
              required
              placeholder="e.g. Home (Jaipur) or Delhi"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.destination}
              onChange={(e) => handleFieldChange('destination', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="leave-contact" className="block font-semibold text-[#443631] mb-1">
              Parent / Emergency Contact
            </label>
            <input
              id="leave-contact"
              type="text"
              required
              placeholder="+91 98765 00001"
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.emergencyContact}
              onChange={(e) => handleFieldChange('emergencyContact', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="leave-reason" className="block font-semibold text-[#443631] mb-1">
            Reason for Leaving
          </label>
          <textarea
            id="leave-reason"
            rows={3}
            required
            placeholder="Explain reason for gatepass request..."
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={formData.reason}
            onChange={(e) => handleFieldChange('reason', e.target.value)}
          />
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
            {isSubmitting ? 'Submitting...' : isEditMode ? 'Save Changes' : 'Submit Gatepass Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
