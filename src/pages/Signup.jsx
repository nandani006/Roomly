import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  Hash,
  Bed,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHostel } from '../context/HostelContext';
import { getRoleConfig } from '../routes/roleConfig';
import { validateEmailFormat } from '../data/users';
import { isValidPhone } from '../utils/validation';

export const Signup = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, registerStudent } = useAuth();
  const { students, rooms, addStudent } = useHostel();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    studentId: '',
    phone: '',
    roomNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [createdAccount, setCreatedAccount] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(getRoleConfig(user.role).dashboardPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedStudentId = formData.studentId.trim().toUpperCase();
    const trimmedPhone = formData.phone.trim();
    const trimmedRoom = formData.roomNumber.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!validateEmailFormat(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. name@college.edu).');
      return;
    }
    if (trimmedStudentId.length < 3) {
      setErrorMessage('Please enter your Student ID / Registration Number.');
      return;
    }
    if (!isValidPhone(trimmedPhone)) {
      setErrorMessage('Please enter a valid 10-digit contact number.');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Password and Confirm Password do not match.');
      return;
    }

    // If student entered a room number, look up an existing room with an open bed; otherwise leave unallocated
    let matchedRoom = null;
    if (trimmedRoom) {
      matchedRoom =
        rooms.find((r) => r.roomNumber === trimmedRoom && r.available > 0) ||
        rooms.find((r) => r.roomNumber === trimmedRoom) ||
        null;
    }

    setIsSubmitting(true);
    const result = registerStudent({
      fullName: trimmedName,
      email: trimmedEmail,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      studentId: trimmedStudentId,
      phone: trimmedPhone,
      roomNumber: trimmedRoom,
      hostel: trimmedRoom ? (matchedRoom?.hostel || 'Rose Hostel') : null,
      floor: trimmedRoom ? (matchedRoom?.floor || 1) : null,
      existingStudents: students,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Unable to complete registration.');
      return;
    }

    // Create actual resident record in shared HostelContext state (visible to Warden immediately)
    addStudent({
      id: result.user.studentId,
      collegeId: result.user.studentId,
      name: result.user.name,
      email: result.user.email,
      phone: result.user.phone,
      course: 'Undergraduate Resident',
      year: '1st Year',
      hostel: trimmedRoom ? (matchedRoom?.hostel || 'Rose Hostel') : null,
      block: trimmedRoom ? (matchedRoom?.hostel || 'Rose Hostel') : null,
      floor: trimmedRoom ? (matchedRoom?.floor || 1) : null,
      room: trimmedRoom || null,
      roomStatus: trimmedRoom ? 'Allocated' : 'Room Not Allocated',
      status: 'Active',
      feeStatus: 'Pending',
      attendance: 100,
    });

    setCreatedAccount(result.user);
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-[#FFFDFA] text-[#51433E] p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5F1] border border-[#EADBD3] text-[#8D5961] mb-1">
            <GraduationCap className="w-4 h-4" />
            <span className="text-xs font-bold tracking-wider uppercase">Roomly Student Registration</span>
          </div>

          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Create Student Account
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] font-sans">
            Register as a hostel resident to access gatepasses, room details, and fee reminders.
          </p>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-5">
          {createdAccount ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-2xl bg-[#E7F1E8] text-[#58775D] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-bold font-heading text-[#443631]">
                  Registration Successful
                </h2>
                <p className="text-xs text-[#756963] leading-relaxed">
                  Welcome, <strong>{createdAccount.name}</strong> ({createdAccount.studentId}). Your student account and resident profile have been created.
                </p>
                <p className="text-[11px] text-[#8B7D76]">
                  Room Status: <strong className="text-[#8D5961]">{createdAccount.room ? `Room ${createdAccount.room}` : 'Room Not Allocated'}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/login', {
                    replace: true,
                    state: {
                      signupSuccess: `Account created for ${createdAccount.email}. Sign in with your password to open your portal.`,
                      registeredEmail: createdAccount.email,
                    },
                  })
                }
                className="w-full py-3 px-4 rounded-[11px] bg-[#8D5961] hover:bg-[#7C4D55] text-white font-semibold shadow-subtle transition-all flex items-center justify-center gap-2 text-xs"
              >
                <span>Proceed to Student Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-[#F1DDDD] border border-[#EADBD3] flex items-start gap-2.5 text-xs text-[#9A5D64]" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Registration Error</p>
                    <p className="text-[11px] mt-0.5">{errorMessage}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="signup-name" className="block font-semibold text-[#443631] mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-name"
                        type="text"
                        required
                        placeholder="e.g. Ananya Verma"
                        className="w-full pl-9 pr-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                        value={formData.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="block font-semibold text-[#443631] mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="ananya@college.edu"
                        className="w-full pl-9 pr-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-student-id" className="block font-semibold text-[#443631] mb-1.5">
                      Student ID / Reg. Number *
                    </label>
                    <div className="relative">
                      <Hash className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-student-id"
                        type="text"
                        required
                        placeholder="e.g. ST2045 or 2410990123"
                        className="w-full pl-9 pr-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] font-mono"
                        value={formData.studentId}
                        onChange={(e) => handleChange('studentId', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-phone" className="block font-semibold text-[#443631] mb-1.5">
                      Contact Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-phone"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-room" className="block font-semibold text-[#443631] mb-1.5">
                    Room Number <span className="text-[#8B7D76] font-normal">(Optional — if already allocated)</span>
                  </label>
                  <div className="relative">
                    <Bed className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                    <input
                      id="signup-room"
                      type="text"
                      placeholder="Leave blank if not allocated yet"
                      className="w-full pl-9 pr-3 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
                      value={formData.roomNumber}
                      onChange={(e) => handleChange('roomNumber', e.target.value)}
                    />
                  </div>
                  <p className="text-[10px] text-[#8B7D76] mt-1">
                    If left blank, your profile defaults to <strong>Room Not Allocated</strong> until the Warden assigns a room.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="signup-password" className="block font-semibold text-[#443631] mb-1.5">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        placeholder="Min. 6 characters"
                        className="w-full pl-9 pr-9 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] font-mono"
                        value={formData.password}
                        onChange={(e) => handleChange('password', e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-2.5 text-[#8B7D76] hover:text-[#443631]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-confirm-password" className="block font-semibold text-[#443631] mb-1.5">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
                      <input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className="w-full pl-9 pr-9 py-2.5 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] font-mono"
                        value={formData.confirmPassword}
                        onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-2.5 text-[#8B7D76] hover:text-[#443631]"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-[11px] bg-[#8D5961] hover:bg-[#7C4D55] text-white font-semibold shadow-subtle transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Creating Account...' : 'Create Student Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-4 border-t border-[#EEE4DD] text-center space-y-2">
                <p className="text-xs text-[#756963]">
                  Already registered?{' '}
                  <Link to="/login" className="font-semibold text-[#8D5961] hover:underline">
                    Back to Sign In
                  </Link>
                </p>
                <p className="text-[10px] text-[#8B7D76] leading-relaxed">
                  Public signup creates Student Resident accounts only. Demonstration auth stores salted hashes locally without email verification.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
