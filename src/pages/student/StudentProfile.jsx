import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Bed,
  GraduationCap,
  ShieldCheck,
  Save,
  CreditCard,
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { computeStudentFeeSummary } from '../../utils/calculations';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { isValidPhone } from '../../utils/validation';

export const StudentProfile = () => {
  const navigate = useNavigate();
  const { user, updateUserProfile } = useAuth();
  const { students, payments, updateStudent } = useHostel();

  const studentId = user?.studentId || user?.id || '';
  const liveStudent = useMemo(
    () =>
      students.find(
        (s) =>
          s.id === studentId ||
          (user?.email && (s.email || '').toLowerCase() === user.email.toLowerCase())
      ) ||
      user ||
      {},
    [students, studentId, user]
  );

  const hasRoom = Boolean(liveStudent.room);

  const feeSummary = useMemo(
    () => computeStudentFeeSummary(payments.filter((p) => p.studentId === studentId)),
    [payments, studentId]
  );

  const [formData, setFormData] = useState({
    phone: liveStudent.phone || '',
    guardianPhone: liveStudent.guardianPhone || '',
    bio: liveStudent.bio || '',
  });
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData({
      phone: liveStudent.phone || '',
      guardianPhone: liveStudent.guardianPhone || '',
      bio: liveStudent.bio || '',
    });
  }, [liveStudent]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSaving) return;

    if (!isValidPhone(formData.phone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!isValidPhone(formData.guardianPhone)) {
      setFormError('Please enter a valid 10-digit guardian emergency phone number.');
      return;
    }
    if (formData.bio.trim().length > 300) {
      setFormError('About / Resident Note cannot exceed 300 characters.');
      return;
    }

    setFormError('');
    setIsSaving(true);
    try {
      updateStudent(studentId, {
        phone: formData.phone.trim(),
        guardianPhone: formData.guardianPhone.trim(),
        bio: formData.bio.trim(),
      });
      updateUserProfile({
        phone: formData.phone.trim(),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Verified resident profile, academic enrollment, room allocation, and contact details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/student/room')}
            className="btn-secondary flex items-center gap-1.5"
          >
            <Bed className="w-3.5 h-3.5" />
            <span>My Room</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/student/payments')}
            className="btn-primary flex items-center gap-1.5"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Fee Ledger</span>
          </button>
        </div>
      </div>

      {/* Top Identity Card */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Avatar src={liveStudent.avatar} name={liveStudent.name || 'Student'} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold font-heading text-[#443631]">
                  {liveStudent.name}
                </h2>
                <StatusBadge status={liveStudent.status || 'Active'} size="xs" />
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#FAF5F1] text-[#8D5961] border border-[#EADBD3]">
                  {studentId}
                </span>
              </div>
              <p className="text-xs text-[#756963] mt-1">
                {liveStudent.course} • {liveStudent.year} • {liveStudent.department || 'Engineering'}
              </p>
              <p className="text-[11px] text-[#8B7D76] mt-0.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#8D5961]" />
                <span>{liveStudent.email || user?.email}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Room & Bed</span>
              <span className="font-bold text-[#443631]">
                {hasRoom
                  ? `Room ${liveStudent.room}${liveStudent.bed ? ` (Bed ${liveStudent.bed})` : ''}`
                  : 'Room Not Allocated'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Attendance</span>
              <span className="font-bold text-[#58775D]">{liveStudent.attendance ?? 100}%</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Pending Fees</span>
              <span className={`font-bold ${feeSummary.totalPending > 0 ? 'text-[#9A5D64]' : 'text-[#58775D]'}`}>
                {formatCurrency(feeSummary.totalPending)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Details + Editable Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Academic & Hostel Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
            <h3 className="text-base font-bold font-heading text-[#443631] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#8D5961]" />
              <span>Academic & Hostel Allocation</span>
            </h3>

            <div className="grid grid-cols-2 gap-3.5 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">College Roll ID</span>
                <span className="font-mono font-semibold text-[#443631]">{liveStudent.collegeId || studentId}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Admission Date</span>
                <span className="font-medium text-[#443631]">{formatDate(liveStudent.admissionDate)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Hostel Building</span>
                <span className="font-medium text-[#443631]">{hasRoom ? (liveStudent.hostel || 'Rose Hostel') : 'Not Allocated'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Floor & Room</span>
                <span className="font-medium text-[#443631]">
                  {hasRoom ? `Floor ${liveStudent.floor || 1} • Room ${liveStudent.room}` : 'Room Not Allocated'}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Date of Birth</span>
                <span className="font-medium text-[#443631]">{formatDate(liveStudent.dob)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Gender</span>
                <span className="font-medium text-[#443631]">{liveStudent.gender || 'Not specified'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3">
            <h3 className="text-base font-bold font-heading text-[#443631] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#8D5961]" />
              <span>Parent / Guardian Record</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Guardian Name</span>
                <span className="font-semibold text-[#443631]">{liveStudent.guardianName || 'Not provided'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Relationship</span>
                <span className="font-medium text-[#443631]">{liveStudent.guardianRelation || 'Guardian'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Editable Contact & Bio Form */}
        <div className="lg:col-span-7 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            <div className="flex items-center justify-between border-b border-[#EEE4DD] pb-3">
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#8D5961]" />
                  <span>Contact & Personal Bio</span>
                </h3>
                <p className="text-[11px] text-[#8B7D76] mt-0.5">
                  Updates sync immediately with the shared hostel resident directory.
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] font-medium border border-[#EAD9D5]" role="alert">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="student-phone" className="block font-semibold text-[#443631] mb-1">
                  My Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8B7D76]" />
                  <input
                    id="student-phone"
                    type="tel"
                    required
                    className="w-full pl-9 pr-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData({ ...formData, phone: e.target.value });
                      if (formError) setFormError('');
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="guardian-phone" className="block font-semibold text-[#443631] mb-1">
                  Emergency / Guardian Phone
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8B7D76]" />
                  <input
                    id="guardian-phone"
                    type="tel"
                    required
                    className="w-full pl-9 pr-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={formData.guardianPhone}
                    onChange={(e) => {
                      setFormData({ ...formData, guardianPhone: e.target.value });
                      if (formError) setFormError('');
                    }}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="student-bio" className="block font-semibold text-[#443631] mb-1">
                About / Resident Note
              </label>
              <textarea
                id="student-bio"
                rows={4}
                placeholder="Share a short bio or room preference..."
                className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                value={formData.bio}
                onChange={(e) => {
                  setFormData({ ...formData, bio: e.target.value });
                  if (formError) setFormError('');
                }}
              />
            </div>

            <div className="pt-3 border-t border-[#EEE4DD] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate('/student/leave')}
                className="text-xs font-semibold text-[#8D5961] hover:underline flex items-center gap-1"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Go to Gatepass Applications →</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary flex items-center gap-1.5 shadow-subtle disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
