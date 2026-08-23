import React, { useState } from 'react';
import { CalendarCheck, Plus, Eye, Printer } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ApplyLeaveModal } from '../../components/leave/ApplyLeaveModal';
import { LeaveDetailModal } from '../../components/leave/LeaveDetailModal';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const StudentLeave = () => {
  const { user } = useAuth();
  const { leaveRequests } = useHostel();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);

  const studentName = user?.name || 'Rahul Sharma';
  const myLeaves = leaveRequests.filter(
    (l) => l.studentName === studentName || l.studentId === 'ST1024'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            My Leave Passes
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Apply for outstation travel and check approval status.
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

      {/* Leave Passes List */}
      {myLeaves.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No leave requests filed"
          description="You currently have no active or past leave requests."
          actionText="Apply for Leave"
          onAction={() => setIsApplyModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myLeaves.map((req) => (
            <div
              key={req.id}
              onClick={() => setSelectedLeave(req)}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] cursor-pointer flex flex-col justify-between space-y-4 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="font-mono text-xs font-semibold text-[#8D5961]">
                    PASS #{req.id}
                  </span>
                  <StatusBadge status={req.status} size="xs" />
                </div>

                <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs space-y-1 my-2">
                  <div className="flex justify-between items-center font-medium">
                    <span className="text-[#443631]">
                      {formatDate(req.from)} → {formatDate(req.to)}
                    </span>
                    <span className="text-[#8D5961] font-semibold">
                      {req.duration}
                    </span>
                  </div>
                  <p className="text-[#756963] text-[11px]">
                    Destination: {req.destination || 'Home Native'}
                  </p>
                </div>

                <p className="text-xs text-[#756963] leading-relaxed">
                  "{req.reason}"
                </p>
              </div>

              <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs">
                <span className="text-[#8D5961] font-medium hover:underline flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View Pass
                </span>

                {req.status === 'Approved' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.print();
                    }}
                    className="px-2.5 py-1 rounded-[11px] text-[11px] font-medium text-[#8D5961] bg-[#F5EBE6] hover:bg-[#EAD9D5] flex items-center gap-1"
                  >
                    <Printer className="w-3 h-3" />
                    <span>Print</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <ApplyLeaveModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />

      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeave(null)}
        request={selectedLeave}
      />
    </div>
  );
};
