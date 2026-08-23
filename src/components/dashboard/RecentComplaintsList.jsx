import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../common/StatusBadge';
import { ComplaintDetailModal } from '../complaints/ComplaintDetailModal';

export const RecentComplaintsList = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { complaints } = useHostel();
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const basePrefix = role === 'warden' ? '/warden' : '/admin';
  const recent = complaints.slice(0, 3);

  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Recent Issues
            </h3>
            <p className="text-xs text-[#8B7D76] mt-0.5">
              Room facility tickets requiring attention
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`${basePrefix}/complaints`)}
            className="text-xs font-semibold text-[#8D5961] hover:text-[#7C4D55] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {recent.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedComplaint(c)}
              className="p-3.5 rounded-xl bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EEE4DD] transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#443631] truncate">
                  {c.title}
                </p>
                <p className="text-[11px] text-[#8B7D76] mt-0.5">
                  Room {c.room} • {c.studentName}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <StatusBadge status={c.priority} size="xs" />
                <StatusBadge status={c.status} size="xs" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <ComplaintDetailModal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        complaint={selectedComplaint}
      />
    </div>
  );
};
