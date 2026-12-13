import React, { useState, useMemo } from 'react';
import {
  CalendarCheck,
  Search,
  Plus
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { LeaveDetailModal } from '../../components/leave/LeaveDetailModal';
import { ApplyLeaveModal } from '../../components/leave/ApplyLeaveModal';
import { formatDate, formatTime12h } from '../../utils/formatters';

export const LeaveRequests = () => {
  const { leaveRequests, approveLeaveRequest, rejectLeaveRequest } = useHostel();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const selectedLeave = useMemo(
    () => leaveRequests.find((l) => l.id === selectedLeaveId) || null,
    [leaveRequests, selectedLeaveId]
  );

  // Filter requests
  const filteredRequests = useMemo(() => {
    return leaveRequests.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        r.studentName.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q) ||
        (r.room && r.room.toLowerCase().includes(q)) ||
        r.reason.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [leaveRequests, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Leave
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Track and manage resident outstation leave requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsApplyModalOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
          <input
            type="text"
            placeholder="Search leave requests..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1">
          {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-[11px] transition-all whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#8D5961] text-white shadow-xs'
                  : 'bg-[#FAF5F1] text-[#756963] hover:text-[#443631] hover:bg-[#F5EBE6]'
              }`}
            >
              {status === 'All' ? 'All Requests' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Leave Requests Cards */}
      {filteredRequests.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No pending leave requests"
          description="You're all caught up."
          actionText="Apply for Leave"
          onAction={() => setIsApplyModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              onClick={() => setSelectedLeaveId(req.id)}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] cursor-pointer flex flex-col justify-between space-y-4 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={req.avatar} name={req.studentName} size="md" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#443631]">
                        {req.studentName}
                      </h3>
                      <p className="text-xs text-[#8B7D76]">
                        Room {req.room} • {req.course}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={req.status} size="xs" />
                </div>

                <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs space-y-1 my-2">
                  <div className="flex justify-between items-center font-medium gap-2">
                    <span className="text-[#443631]">
                      {formatDate(req.from)} {formatTime12h(req.departureTime)} → {formatDate(req.to)} {formatTime12h(req.returnTime)}
                    </span>
                    <span className="text-[#8D5961] font-semibold whitespace-nowrap">
                      {req.duration}
                    </span>
                  </div>
                  <p className="text-[#756963] text-[11px]">
                    Destination: {req.destination || 'Home Residence'}
                  </p>
                </div>

                <p className="text-xs text-[#756963] line-clamp-2 leading-relaxed">
                  "{req.reason}"
                </p>
              </div>

              {/* Actions (Approve / Decline for Pending) */}
              <div
                className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[11px] text-[#8B7D76]">
                  ID: <span className="font-mono text-[#443631]">{req.id}</span>
                </span>

                {req.status === 'Pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => rejectLeaveRequest(req.id)}
                      className="px-3 py-1 rounded-[11px] font-medium text-[#9A5D64] bg-[#F1DDDD] hover:bg-[#EAD9D5] transition-colors"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => approveLeaveRequest(req.id)}
                      className="px-3 py-1 rounded-[11px] font-medium text-white bg-[#8D5961] hover:bg-[#7C4D55] transition-colors shadow-xs"
                    >
                      Approve
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeaveId(null)}
        request={selectedLeave}
      />

      <ApplyLeaveModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />
    </div>
  );
};
