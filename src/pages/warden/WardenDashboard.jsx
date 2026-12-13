import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  CalendarCheck,
  Wrench,
  UtensilsCrossed,
  ArrowRight,
  Eye,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LeaveDetailModal } from '../../components/leave/LeaveDetailModal';
import { ComplaintDetailModal } from '../../components/complaints/ComplaintDetailModal';
import { formatDate, formatCurrency, formatTime12h } from '../../utils/formatters';

export const WardenDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { metrics, leaveRequests, complaints, mess, activityTimeline, approveLeaveRequest, rejectLeaveRequest } = useHostel();

  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);

  const selectedLeave = leaveRequests.find((l) => l.id === selectedLeaveId) || null;
  const selectedComplaint = complaints.find((c) => c.id === selectedComplaintId) || null;

  const firstName = user?.name?.split(' ')[0] || 'Neha';

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').slice(0, 3);
  const activeComplaints = complaints.filter((c) => c.status !== 'Resolved').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          Good morning, {firstName} 👋
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          Here's what needs your attention across the 4 hostel residences today.
        </p>
      </div>

      {/* 2. Operational Stat Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={ClipboardCheck}
          title="Today's Roll-Call"
          value={`${metrics.attendance.rate}%`}
          subtitle={`${metrics.attendance.present} of ${metrics.totalResidents} verified present`}
          onClick={() => navigate('/warden/attendance')}
        />

        <StatCard
          icon={CalendarCheck}
          title="Pending Gatepasses"
          value={String(metrics.leaves.pending)}
          subtitle={`${metrics.attendance.onLeave} residents currently on leave`}
          onClick={() => navigate('/warden/leave')}
        />

        <StatCard
          icon={CreditCard}
          title="Pending Hostel Fees"
          value={formatCurrency(metrics.payments.pending, true)}
          subtitle={`${metrics.payments.overdueCount} overdue • ${metrics.payments.dueSoonCount} due soon`}
          onClick={() => navigate('/warden/payments')}
        />

        <StatCard
          icon={Wrench}
          title="Open Issues"
          value={String(metrics.complaints.open + metrics.complaints.inProgress)}
          subtitle="Room repair requests"
          onClick={() => navigate('/warden/complaints')}
        />
      </div>

      {/* 3. Action Queues: Pending Leave Passes & Active Maintenance Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Leave Passes Card */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  Pending Leave Approvals
                </h3>
                <p className="text-xs text-[#8B7D76]">Requires warden sign-off</p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/warden/leave')}
                className="text-xs font-semibold text-[#8D5961] hover:text-[#7C4D55] flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {pendingLeaves.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center text-xs text-[#8B7D76]">
                  All pending gatepass applications have been reviewed.
                </div>
              ) : (
                pendingLeaves.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#443631]">{req.studentName}</p>
                        <p className="text-[11px] text-[#8B7D76]">{req.hostel || 'Rose Hostel'} • Room {req.room} ({req.course})</p>
                      </div>
                      <span className="font-mono text-[10px] text-[#8D5961] font-semibold text-right">
                        {formatDate(req.from)} {formatTime12h(req.departureTime)} → {formatDate(req.to)} {formatTime12h(req.returnTime)}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#756963] line-clamp-1 italic">
                      "{req.reason}"
                    </p>

                    <div className="pt-2 border-t border-[#EEE4DD]/80 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedLeaveId(req.id)}
                        className="text-[#8D5961] hover:underline font-medium flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> Review Details
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => rejectLeaveRequest(req.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#9A5D64] bg-[#F1DDDD] hover:bg-[#EAD9D5] transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => approveLeaveRequest(req.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white bg-[#8D5961] hover:bg-[#7C4D55] transition-colors shadow-xs"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Active Maintenance Issues */}
        <div className="lg:col-span-6 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  Active Facility Tickets
                </h3>
                <p className="text-xs text-[#8B7D76]">Room repairs in progress</p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/warden/complaints')}
                className="text-xs font-semibold text-[#8D5961] hover:text-[#7C4D55] flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {activeComplaints.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedComplaintId(c.id)}
                  className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] transition-colors cursor-pointer space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#443631] truncate">{c.title}</p>
                    <StatusBadge status={c.priority} size="xs" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#8B7D76]">
                    <span>{c.hostel || 'Rose Hostel'} • Room {c.room} ({c.studentName})</span>
                    <span>Staff: <strong className="text-[#8D5961]">{c.assignedStaff || 'Assigned'}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Dining Schedule (4 Meals) & Recent Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Mess Schedule with 4 Meals */}
        <div className="lg:col-span-7 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  Today's Dining Schedule
                </h3>
                <p className="text-xs text-[#8B7D76]">4 central dining hall meal sessions</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/warden/mess')}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Manage Menu →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Breakfast</span>
              <p className="text-xs font-semibold text-[#443631] mt-1 line-clamp-2">{mess.today.breakfast.highlight}</p>
              <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.breakfast.timing}</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Lunch</span>
              <p className="text-xs font-semibold text-[#443631] mt-1 line-clamp-2">{mess.today.lunch.highlight}</p>
              <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.lunch.timing}</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Snacks</span>
              <p className="text-xs font-semibold text-[#443631] mt-1 line-clamp-2">{mess.today.snacks.highlight}</p>
              <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.snacks.timing}</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold text-[#8D5961] uppercase block">Dinner</span>
              <p className="text-xs font-semibold text-[#443631] mt-1 line-clamp-2">{mess.today.dinner.highlight}</p>
              <span className="text-[10px] text-[#8B7D76] block mt-1">{mess.today.dinner.timing}</span>
            </div>
          </div>
        </div>

        {/* Recent Hostel Activity */}
        <div className="lg:col-span-5 bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-[#443631]">
                Recent Hostel Activity
              </h3>
              <p className="text-xs text-[#8B7D76]">Operations and updates</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {activityTimeline.slice(0, 3).map((act) => (
              <div
                key={act.id}
                className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs flex items-start gap-2.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#8D5961] mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#443631] truncate">{act.title}</p>
                  <span className="text-[10px] text-[#8B7D76]">{act.actor} • {act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeaveId(null)}
        request={selectedLeave}
      />

      <ComplaintDetailModal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaintId(null)}
        complaint={selectedComplaint}
      />
    </div>
  );
};
