import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../common/StatusBadge';
import { LeaveDetailModal } from '../leave/LeaveDetailModal';
import { formatDate } from '../../utils/formatters';

export const PendingLeaveList = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { leaveRequests } = useHostel();
  const [selectedLeave, setSelectedLeave] = useState(null);

  const basePrefix = role === 'warden' ? '/warden' : '/admin';
  const pendingLeaves = leaveRequests.slice(0, 3);

  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Pending Leave Passes
            </h3>
            <p className="text-xs text-[#8B7D76] mt-0.5">
              Resident outstation requests
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`${basePrefix}/leave`)}
            className="text-xs font-semibold text-[#8D5961] hover:text-[#7C4D55] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {pendingLeaves.map((l) => (
            <div
              key={l.id}
              onClick={() => setSelectedLeave(l)}
              className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#443631] truncate">
                  {l.studentName} — Room {l.room}
                </p>
                <p className="text-[11px] text-[#8B7D76] mt-0.5">
                  {formatDate(l.from)} → {formatDate(l.to)} ({l.duration})
                </p>
              </div>

              <div className="flex-shrink-0">
                <StatusBadge status={l.status} size="xs" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeave(null)}
        request={selectedLeave}
      />
    </div>
  );
};
