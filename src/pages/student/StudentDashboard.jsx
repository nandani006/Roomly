import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bed,
  ClipboardCheck,
  CreditCard,
  Wrench,
  UtensilsCrossed,
  CalendarCheck,
  BellRing,
  ArrowRight,
  Plus,
  Coffee,
  Sun,
  Cookie,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ApplyLeaveModal } from '../../components/leave/ApplyLeaveModal';
import { AddComplaintModal } from '../../components/complaints/AddComplaintModal';
import { formatDate } from '../../utils/formatters';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { rooms, mess, leaveRequests, complaints, notices } = useHostel();

  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const [isReportIssueOpen, setIsReportIssueOpen] = useState(false);

  const studentName = user?.name || 'Rahul Sharma';
  const firstName = studentName.split(' ')[0] || 'Rahul';
  const studentHostel = user?.hostel || 'Rose Hostel';
  const myRoomNumber = user?.room || '203';
  const myBedNumber = user?.bed || '2';

  const myRoom =
    rooms.find(
      (r) =>
        r.hostel === studentHostel &&
        (r.roomNumber === myRoomNumber || r.id === `rose-${myRoomNumber}`)
    ) || rooms[0];

  const roommates = myRoom
    ? myRoom.beds.filter((b) => b.status === 'Occupied' && b.residentName !== studentName)
    : [];

  const myLeaves = leaveRequests.filter(
    (l) => l.studentName === studentName || l.studentId === 'ST1024'
  );
  const myComplaints = complaints.filter(
    (c) => c.studentName === studentName || c.studentId === 'ST1024' || c.room === myRoomNumber
  );
  const activeIssuesCount = myComplaints.filter((c) => c.status !== 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* 1. Personal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Good morning, {firstName} 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Here's everything you need for your hostel stay.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsApplyLeaveOpen(true)}
            className="btn-primary flex items-center gap-1.5 shadow-subtle"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Apply for Leave</span>
          </button>

          <button
            onClick={() => setIsReportIssueOpen(true)}
            className="btn-secondary flex items-center gap-1.5"
          >
            <Wrench className="w-4 h-4" />
            <span>Report an Issue</span>
          </button>
        </div>
      </div>

      {/* 2. Personal Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Bed}
          title="My Room"
          value={`Room ${myRoomNumber}`}
          subtitle={`${studentHostel} · Bed ${myBedNumber}`}
          onClick={() => navigate('/student/room')}
        />

        <StatCard
          icon={ClipboardCheck}
          title="My Attendance"
          value="94%"
          subtitle="Good academic standing"
          onClick={() => navigate('/student/attendance')}
        />

        <StatCard
          icon={CreditCard}
          title="Fee Status"
          value="Paid"
          subtitle="Semester dues cleared"
          onClick={() => navigate('/student/payments')}
        />

        <StatCard
          icon={Wrench}
          title="My Issues"
          value={activeIssuesCount || '1'}
          subtitle={activeIssuesCount > 0 ? "Maintenance ticket active" : "All issues resolved"}
          onClick={() => navigate('/student/complaints')}
        />
      </div>

      {/* 3. Today's 4 Dining Meals Card & Roommates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Mess Card with 4 meals */}
        <div className="lg:col-span-7 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-[#443631]">
                    Today's Dining Hall Menu
                  </h3>
                  <p className="text-xs text-[#8B7D76]">4 balanced meals served daily</p>
                </div>
              </div>

              <button
                onClick={() => navigate('/student/mess')}
                className="text-xs font-semibold text-[#8D5961] hover:underline flex items-center gap-1"
              >
                <span>Full Menu</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* 4 meal boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Breakfast</span>
                <p className="text-xs font-semibold text-[#443631] mt-0.5 line-clamp-2">{mess.today.breakfast.highlight}</p>
                <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.breakfast.timing}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Lunch</span>
                <p className="text-xs font-semibold text-[#443631] mt-0.5 line-clamp-2">{mess.today.lunch.highlight}</p>
                <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.lunch.timing}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Snacks</span>
                <p className="text-xs font-semibold text-[#443631] mt-0.5 line-clamp-2">{mess.today.snacks.highlight}</p>
                <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.snacks.timing}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Dinner</span>
                <p className="text-xs font-semibold text-[#443631] mt-0.5 line-clamp-2">{mess.today.dinner.highlight}</p>
                <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.dinner.timing}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs text-[#8B7D76]">
            <span>Rating: <strong className="text-[#443631]">⭐ {mess.stats.overallRating} / 5.0</strong></span>
            <button
              onClick={() => navigate('/student/mess')}
              className="text-[#8D5961] font-medium hover:underline"
            >
              Rate Today's Food →
            </button>
          </div>
        </div>

        {/* Room & Roommates */}
        <div className="lg:col-span-5 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <Bed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-[#443631]">
                    My Roommates
                  </h3>
                  <p className="text-xs text-[#8B7D76]">{studentHostel} · Room {myRoomNumber}</p>
                </div>
              </div>

              <button
                onClick={() => navigate('/student/room')}
                className="text-xs font-semibold text-[#8D5961] hover:underline"
              >
                View Room →
              </button>
            </div>

            <div className="space-y-2">
              {roommates.map((rm) => (
                <div
                  key={rm.bedId}
                  className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#443631]">{rm.residentName}</p>
                    <p className="text-[10px] text-[#8B7D76]">{rm.course}</p>
                  </div>
                  <span className="text-[10px] font-bold text-[#8D5961] bg-white px-2 py-0.5 rounded-md border border-[#EADBD3]">
                    Bed {rm.bedId}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. My Outstation Passes & Active Circulars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* My Outstation Passes */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-heading text-[#443631]">
              My Upcoming Leave Passes
            </h3>
            <button
              onClick={() => navigate('/student/leave')}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              View All →
            </button>
          </div>

          <div className="space-y-2.5">
            {myLeaves.slice(0, 2).map((l) => (
              <div
                key={l.id}
                onClick={() => navigate('/student/leave')}
                className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] flex items-center justify-between text-xs cursor-pointer transition-colors"
              >
                <div>
                  <p className="font-semibold text-[#443631]">
                    {formatDate(l.from)} → {formatDate(l.to)} ({l.duration})
                  </p>
                  <p className="text-[11px] text-[#8B7D76] mt-0.5 truncate max-w-xs">{l.reason}</p>
                </div>
                <StatusBadge status={l.status} size="xs" />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Notices */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Hostel Notices & Circulars
            </h3>
            <button
              onClick={() => navigate('/student/notices')}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Notice Board →
            </button>
          </div>

          <div className="space-y-2.5">
            {notices.slice(0, 2).map((n) => (
              <div
                key={n.id}
                onClick={() => navigate('/student/notices')}
                className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] flex items-center justify-between text-xs cursor-pointer transition-colors"
              >
                <div>
                  <p className="font-semibold text-[#443631]">{n.title}</p>
                  <p className="text-[11px] text-[#8B7D76]">{n.category}</p>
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
