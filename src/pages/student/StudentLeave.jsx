import React, { useState, useMemo } from 'react';
import { CalendarCheck, Plus, Eye, Printer, Clock, Edit2 } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ApplyLeaveModal } from '../../components/leave/ApplyLeaveModal';
import { LeaveDetailModal } from '../../components/leave/LeaveDetailModal';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatTime12h } from '../../utils/formatters';

export const StudentLeave = () => {
  const { user } = useAuth();
  const { leaveRequests } = useHostel();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [leaveToEdit, setLeaveToEdit] = useState(null);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const studentId = user?.studentId || user?.id || '';

  const myLeaves = useMemo(
    () => leaveRequests.filter((l) => l.studentId === studentId),
    [leaveRequests, studentId]
  );

  const selectedLeave = useMemo(
    () => myLeaves.find((l) => l.id === selectedLeaveId) || null,
    [myLeaves, selectedLeaveId]
  );

  const filteredLeaves = useMemo(
    () => myLeaves.filter((l) => statusFilter === 'All' || l.status === statusFilter),
    [myLeaves, statusFilter]
  );

  const pendingCount = myLeaves.filter((l) => l.status === 'Pending').length;
  const approvedCount = myLeaves.filter((l) => l.status === 'Approved').length;
  const rejectedCount = myLeaves.filter((l) => l.status === 'Rejected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Gatepass & Leave Passes
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Apply for outstation gatepasses and track warden approval status in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsApplyModalOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Apply for Gatepass</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Total Applied</span>
          <span className="text-xl font-bold font-heading text-[#443631]">{myLeaves.length}</span>
        </div>
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Pending Review</span>
          <span className="text-xl font-bold font-heading text-[#A47745]">{pendingCount}</span>
        </div>
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Approved</span>
          <span className="text-xl font-bold font-heading text-[#58775D]">{approvedCount}</span>
        </div>
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Rejected</span>
          <span className="text-xl font-bold font-heading text-[#9A5D64]">{rejectedCount}</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#EEE4DD]">
        {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              statusFilter === st
                ? 'bg-[#8D5961] text-white shadow-xs'
                : 'text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1]'
            }`}
          >
            {st === 'All' ? `All (${myLeaves.length})` : st}
          </button>
        ))}
      </div>

      {/* Leave Passes List */}
      {filteredLeaves.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No gatepass applications found"
          description={statusFilter === 'All' ? 'You currently have no active or past gatepass applications.' : `No ${statusFilter.toLowerCase()} gatepass applications found.`}
          actionText="Apply for Gatepass"
          onAction={() => setIsApplyModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLeaves.map((req) => (
            <div
              key={req.id}
              onClick={() => setSelectedLeaveId(req.id)}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] cursor-pointer flex flex-col justify-between space-y-4 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#8D5961]">
                      GATEPASS #{req.id}
                    </span>
                    {req.appliedOn && (
                      <p className="text-[10px] text-[#8B7D76] mt-0.5">Submitted {req.appliedOn}</p>
                    )}
                  </div>
                  <StatusBadge status={req.status} size="xs" />
                </div>

                <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs space-y-1.5 my-2">
                  <div className="flex justify-between items-center font-medium gap-2">
                    <span className="text-[#443631] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#8D5961] flex-shrink-0" />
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

                <p className="text-xs text-[#756963] leading-relaxed">
                  "{req.reason}"
                </p>

                {req.wardenRemarks && req.status !== 'Pending' && (
                  <p className="mt-2 text-[11px] text-[#51433E] bg-[#FAF5F1] px-2.5 py-1.5 rounded-lg border border-[#EEE4DD]">
                    <span className="font-semibold">Warden:</span> {req.wardenRemarks}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs">
                <span className="text-[#8D5961] font-medium hover:underline flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View Details
                </span>

                <div className="flex items-center gap-2">
                  {req.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLeaveToEdit(req);
                        setIsApplyModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-[11px] text-[11px] font-medium text-[#8D5961] bg-[#FAF5F1] hover:bg-[#F5EBE6] border border-[#EADBD3] flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  )}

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
                      <span>Print Pass</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <ApplyLeaveModal
        isOpen={isApplyModalOpen}
        onClose={() => {
          setIsApplyModalOpen(false);
          setLeaveToEdit(null);
        }}
        leaveToEdit={leaveToEdit}
      />

      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeaveId(null)}
        request={selectedLeave}
      />
    </div>
  );
};
