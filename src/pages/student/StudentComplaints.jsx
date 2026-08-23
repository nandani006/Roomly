import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Filter
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { AddComplaintModal } from '../../components/complaints/AddComplaintModal';
import { ComplaintDetailModal } from '../../components/complaints/ComplaintDetailModal';

export const StudentComplaints = () => {
  const { complaints } = useHostel();
  const { user } = useAuth();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const studentName = user?.name || 'Rahul Sharma';
  const studentId = user?.studentId || user?.id || 'ST1024';
  const studentRoom = user?.room || '203';

  // Filter complaints strictly for the logged-in student
  const myComplaints = complaints.filter((c) => {
    const isMine =
      c.studentId === studentId ||
      c.studentName === studentName ||
      (c.room === studentRoom && (c.hostel === user?.hostel || !c.hostel));

    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return isMine && matchesStatus;
  });

  const openCount = myComplaints.filter((c) => c.status === 'Open').length;
  const inProgressCount = myComplaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = myComplaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            My Issues
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Report and track room maintenance and facility repair requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Report an Issue</span>
        </button>
      </div>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Open</span>
            <span className="text-lg font-bold font-heading text-[#443631]">{openCount}</span>
          </div>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#FAF5F1] text-[#A47745]">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">In Progress</span>
            <span className="text-lg font-bold font-heading text-[#A47745]">{inProgressCount}</span>
          </div>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#FAF5F1] text-[#58775D]">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Resolved</span>
            <span className="text-lg font-bold font-heading text-[#58775D]">{resolvedCount}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#EEE4DD] pb-1">
        {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === st
                ? 'bg-[#8D5961] text-white shadow-xs'
                : 'text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      {myComplaints.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No issues reported"
          description="Everything in your room is in good working condition. Click below if you need any repairs."
          actionText="Report an Issue"
          onAction={() => setIsAddModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {myComplaints.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedComplaint(c)}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] hover-lift cursor-pointer transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#FAF5F1] text-[#8D5961] border border-[#EADBD3]">
                    {c.id}
                  </span>
                  <h3 className="text-sm font-bold font-heading text-[#443631]">
                    {c.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={c.priority} size="xs" />
                  <StatusBadge status={c.status} size="xs" />
                </div>
              </div>

              <p className="text-xs text-[#756963] line-clamp-2">
                {c.description}
              </p>

              <div className="pt-3 border-t border-[#EEE4DD]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B7D76]">
                <div className="flex items-center gap-3">
                  <span>Room: <strong className="text-[#443631]">{c.hostel || user?.hostel || 'Rose Hostel'} Room {c.room}</strong></span>
                  <span>Category: <strong className="text-[#443631]">{c.category}</strong></span>
                  {c.assignedStaff && (
                    <span>Assigned: <strong className="text-[#8D5961]">{c.assignedStaff}</strong></span>
                  )}
                </div>

                <span className="font-medium text-[#8D5961] hover:underline flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View Timeline
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <AddComplaintModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <ComplaintDetailModal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        complaint={selectedComplaint}
      />
    </div>
  );
};
