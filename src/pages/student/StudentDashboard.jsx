import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bed,
  ClipboardCheck,
  CreditCard,
  Wrench,
  UtensilsCrossed,
  CalendarCheck,
  Bell,
  ArrowRight,
  User,
  AlertTriangle,
  Clock,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ApplyLeaveModal } from '../../components/leave/ApplyLeaveModal';
import { AddComplaintModal } from '../../components/complaints/AddComplaintModal';
import { formatDate, formatCurrency, formatTime12h } from '../../utils/formatters';
import { computeStudentFeeSummary } from '../../utils/calculations';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    students,
    rooms,
    attendance,
    payments,
    mess,
    leaveRequests,
    complaints,
    notices,
    notifications,
    markNotificationAsRead
  } = useHostel();

  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const [isReportIssueOpen, setIsReportIssueOpen] = useState(false);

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

  const studentName = liveStudent.name || user?.name || 'Resident';
  const firstName = studentName.split(' ')[0] || 'Resident';
  const hasRoom = Boolean(liveStudent.room);
  const studentHostel = hasRoom ? (liveStudent.hostel || 'Hostel') : 'Room Not Allocated';
  const myRoomNumber = liveStudent.room || null;
  const myBedNumber = liveStudent.bed || null;

  const myRoom = useMemo(() => {
    if (!hasRoom) return null;
    return (
      rooms.find(
        (r) =>
          (!liveStudent.hostel || r.hostel === liveStudent.hostel) &&
          r.roomNumber === String(myRoomNumber)
      ) || null
    );
  }, [rooms, liveStudent.hostel, myRoomNumber, hasRoom]);

  const roommates = myRoom
    ? myRoom.beds.filter((b) => b.status === 'Occupied' && b.residentId !== studentId)
    : [];

  const myAttendanceRecord = useMemo(
    () => attendance.find((a) => a.studentId === studentId) || null,
    [attendance, studentId]
  );

  const myPayments = useMemo(
    () => payments.filter((p) => p.studentId === studentId),
    [payments, studentId]
  );
  const feeSummary = useMemo(() => computeStudentFeeSummary(myPayments), [myPayments]);

  const myLeaves = useMemo(
    () => leaveRequests.filter((l) => l.studentId === studentId),
    [leaveRequests, studentId]
  );
  const pendingLeavesCount = myLeaves.filter((l) => l.status === 'Pending').length;
  const latestLeave = myLeaves[0] || null;

  const myComplaints = useMemo(
    () => complaints.filter((c) => c.studentId === studentId),
    [complaints, studentId]
  );
  const activeIssuesCount = myComplaints.filter((c) => c.status !== 'Resolved').length;

  const myNotifications = useMemo(() => {
    return notifications
      .filter((n) => {
        const targetRole = n.recipientRole || (n.recipientStudentId ? 'student' : 'all');
        if (targetRole === 'all') return true;
        if (targetRole === 'student') return !n.recipientStudentId || n.recipientStudentId === studentId;
        return false;
      })
      .slice(0, 4);
  }, [notifications, studentId]);

  const myNotices = useMemo(() => {
    return [...notices]
      .filter((n) => n.audience === 'Everyone' || n.audience === 'Students' || n.audience === studentHostel)
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return new Date(b.publishDate) - new Date(a.publishDate);
      })
      .slice(0, 3);
  }, [notices, studentHostel]);

  return (
    <div className="space-y-6">
      {/* 1. Personalized Welcome Header & Profile Pill */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EBE6] text-[#8D5961] border border-[#EADBD3]">
              {studentId}
            </span>
            <span className="text-xs text-[#8B7D76]">
              {liveStudent.course || 'Computer Science & Engineering'} • {liveStudent.year || '2nd Year'}
            </span>
          </div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            {hasRoom
              ? `${studentHostel} • Room ${myRoomNumber}${myBedNumber ? ` (Bed ${myBedNumber})` : ''}`
              : 'Room Not Allocated'}{' '}
            • Today's Roll-Call: <strong>{myAttendanceRecord?.status || 'Present'}</strong>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsApplyLeaveOpen(true)}
            className="btn-primary flex items-center gap-1.5 shadow-subtle"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Apply Gatepass</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/student/payments')}
            className="btn-secondary flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4" />
            <span>Fee Details</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReportIssueOpen(true)}
            className="btn-secondary flex items-center gap-1.5"
          >
            <Wrench className="w-4 h-4" />
            <span>Report Issue</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/student/profile')}
            className="px-3 py-2 text-xs font-semibold rounded-[11px] bg-white border border-[#EEE4DD] text-[#51433E] hover:bg-[#FAF5F1] flex items-center gap-1.5 transition-colors"
          >
            <User className="w-3.5 h-3.5 text-[#8D5961]" />
            <span>Profile</span>
          </button>
        </div>
      </div>

      {/* Fee Due-Date Alert Banner (if Due Soon or Overdue) */}
      {(feeSummary.hasOverdue || feeSummary.hasDueSoon) && (
        <div
          onClick={() => navigate('/student/payments')}
          className={`p-4 rounded-[18px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs cursor-pointer transition-all ${
            feeSummary.hasOverdue
              ? 'bg-[#F1DDDD] border-[#EADBD3] text-[#9A5D64]'
              : 'bg-[#FBF0D9] border-[#EADBD3] text-[#B26B1F]'
          }`}
        >
          <div className="flex items-center gap-3">
            {feeSummary.hasOverdue ? (
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <Clock className="w-5 h-5 flex-shrink-0" />
            )}
            <div>
              <p className="font-bold">
                {feeSummary.hasOverdue ? 'Payment Overdue' : 'Fee Due Soon'}
              </p>
              <p className="mt-0.5">
                Pending balance: <strong>{formatCurrency(feeSummary.totalPending)}</strong> • Due Date:{' '}
                <strong>{formatDate(feeSummary.nextDueDate)}</strong>
              </p>
            </div>
          </div>
          <span className="font-semibold underline whitespace-nowrap">View Fee Details →</span>
        </div>
      )}

      {/* 2. Personal Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Bed}
          title="My Room & Bed"
          value={hasRoom ? `Room ${myRoomNumber}` : 'Not Allocated'}
          subtitle={
            hasRoom
              ? `${studentHostel}${myBedNumber ? ` · Bed ${myBedNumber}` : ''}`
              : 'Room Not Allocated'
          }
          onClick={() => navigate('/student/room')}
        />

        <StatCard
          icon={ClipboardCheck}
          title="Attendance"
          value={`${liveStudent.attendance ?? 100}%`}
          subtitle={`Today: ${myAttendanceRecord?.status || 'Present'}`}
          onClick={() => navigate('/student/attendance')}
        />

        <StatCard
          icon={CreditCard}
          title="Pending Fee"
          value={formatCurrency(feeSummary.totalPending)}
          subtitle={
            feeSummary.nextDueDate
              ? `Due ${formatDate(feeSummary.nextDueDate)} • Paid ${formatCurrency(feeSummary.totalPaid)}`
              : 'All semester fees settled'
          }
          badgeText={feeSummary.reminderLabel}
          onClick={() => navigate('/student/payments')}
        />

        <StatCard
          icon={CalendarCheck}
          title="Gatepass Status"
          value={latestLeave ? latestLeave.status : 'No Passes'}
          subtitle={`${pendingLeavesCount} pending • ${myLeaves.length} total`}
          badgeText={`${activeIssuesCount} active issue${activeIssuesCount === 1 ? '' : 's'}`}
          onClick={() => navigate('/student/leave')}
        />
      </div>

      {/* 3. Gatepass Applications & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gatepass Status Card */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-[#443631]">
                Gatepass Applications
              </h3>
              <p className="text-xs text-[#8B7D76]">Live status synchronized with warden review</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/leave')}
              className="text-xs font-semibold text-[#8D5961] hover:underline flex items-center gap-1"
            >
              <span>Manage Passes</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {myLeaves.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center text-xs text-[#8B7D76]">
              No gatepass applications submitted yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {myLeaves.slice(0, 3).map((l) => (
                <div
                  key={l.id}
                  onClick={() => navigate('/student/leave')}
                  className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] flex items-center justify-between gap-3 text-xs cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#443631]">
                      {formatDate(l.from)} {formatTime12h(l.departureTime)} → {formatDate(l.to)} {formatTime12h(l.returnTime)} ({l.duration})
                    </p>
                    <p className="text-[11px] text-[#8B7D76] mt-0.5 truncate">{l.destination} — {l.reason}</p>
                  </div>
                  <StatusBadge status={l.status} size="xs" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications Card */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  Recent Notifications
                </h3>
                <p className="text-xs text-[#8B7D76]">
                  {myNotifications.filter((n) => !n.read).length} unread alerts
                </p>
              </div>
            </div>
          </div>

          {myNotifications.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center text-xs text-[#8B7D76]">
              You have no notifications right now.
            </div>
          ) : (
            <div className="space-y-2">
              {myNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationAsRead(n.id);
                    if (n.link) navigate(n.link);
                  }}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                    !n.read
                      ? 'bg-[#FAF5F1] border-[#D9B9BD] hover:bg-[#F5EBE6]'
                      : 'bg-white border-[#EEE4DD] hover:bg-[#FAF5F1]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#443631] truncate">
                      {!n.read && <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#8D5961] mr-1.5" />}
                      {n.title}
                    </p>
                    <p className="text-[11px] text-[#756963] mt-0.5 line-clamp-1">{n.message}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markNotificationAsRead(n.id);
                      }}
                      title="Mark as read"
                      className="p-1 rounded-lg text-[#8D5961] hover:bg-white flex-shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Today's Dining Hall Menu, Roommates & Important Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Mess Card */}
        <div className="lg:col-span-5 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-[#443631]">
                    Today's Mess Menu
                  </h3>
                  <p className="text-xs text-[#8B7D76]">4 balanced meals daily</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/student/mess')}
                className="text-xs font-semibold text-[#8D5961] hover:underline flex items-center gap-1"
              >
                <span>Full Menu</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {['breakfast', 'lunch', 'snacks', 'dinner'].map((mealKey) => (
                <div key={mealKey} className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                  <span className="text-[10px] font-bold text-[#8D5961] uppercase block">
                    {mealKey === 'snacks' ? 'Evening Snacks' : mealKey}
                  </span>
                  <p className="text-xs font-semibold text-[#443631] mt-0.5 line-clamp-2">
                    {mess.today[mealKey].highlight}
                  </p>
                  <span className="text-[10px] text-[#8B7D76] block mt-1">
                    {mess.today[mealKey].timing}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Roommates */}
        <div className="lg:col-span-3 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-[#443631]">My Roommates</h3>
              <p className="text-xs text-[#8B7D76]">{studentHostel} · {myRoomNumber}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/room')}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Room →
            </button>
          </div>

          <div className="space-y-2">
            {roommates.length === 0 ? (
              <p className="text-xs text-[#8B7D76] p-3 rounded-xl bg-[#FAF5F1]">No roommates assigned yet.</p>
            ) : (
              roommates.map((rm) => (
                <div
                  key={rm.bedId}
                  className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] flex items-center justify-between text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#443631] truncate">{rm.residentName}</p>
                    <p className="text-[10px] text-[#8B7D76] truncate">{rm.course}</p>
                  </div>
                  <span className="text-[10px] font-bold text-[#8D5961] bg-white px-2 py-0.5 rounded-md border border-[#EADBD3] flex-shrink-0">
                    Bed {rm.bedId}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Important Hostel Notices */}
        <div className="lg:col-span-4 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Important Notices
            </h3>
            <button
              type="button"
              onClick={() => navigate('/student/notices')}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Notice Board →
            </button>
          </div>

          <div className="space-y-2.5">
            {myNotices.map((n) => (
              <div
                key={n.id}
                onClick={() => navigate('/student/notices')}
                className="p-3 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#443631] truncate">{n.title}</p>
                  <p className="text-[10px] text-[#8B7D76]">{n.category} • {formatDate(n.publishDate)}</p>
                </div>
                <StatusBadge status={n.priority} size="xs" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ApplyLeaveModal
        isOpen={isApplyLeaveOpen}
        onClose={() => setIsApplyLeaveOpen(false)}
      />

      <AddComplaintModal
        isOpen={isReportIssueOpen}
        onClose={() => setIsReportIssueOpen(false)}
      />
    </div>
  );
};
