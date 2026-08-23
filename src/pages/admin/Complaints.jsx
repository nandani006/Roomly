import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Search,
  Plus
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ComplaintDetailModal } from '../../components/complaints/ComplaintDetailModal';
import { AddComplaintModal } from '../../components/complaints/AddComplaintModal';
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES } from '../../data/complaints';

export const Complaints = () => {
  const { complaints } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [hostelFilter, setHostelFilter] = useState('All');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        c.title.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        (c.hostel && c.hostel.toLowerCase().includes(q)) ||
        c.room.toLowerCase().includes(q);

      const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesHostel = hostelFilter === 'All' || c.hostel === hostelFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesHostel;
    });
  }, [complaints, searchQuery, categoryFilter, statusFilter, hostelFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Issues & Maintenance
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Track student complaints, dispatch technicians, and resolve room repair tickets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Report Issue</span>
        </button>
      </div>

      {/* Filter Ribbon */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
            <input
              type="text"
              placeholder="Search by ticket #, resident, or room..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={hostelFilter}
              onChange={(e) => setHostelFilter(e.target.value)}
            >
              <option value="All">All Hostels</option>
              <option value="Rose Hostel">Rose Hostel</option>
              <option value="Maple Hostel">Maple Hostel</option>
              <option value="Nightingale Hostel">Nightingale Hostel</option>
              <option value="Bloom Hostel">Bloom Hostel</option>
            </select>
          </div>

          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Issues Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        {filteredComplaints.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No open issues found"
            description="Everything looks good around the hostel or no tickets matched your filter."
            actionText="Report an Issue"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Ticket & Issue</th>
                  <th className="px-5 py-3.5">Hostel & Room</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Assigned Technician</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4DD]/60">
                {filteredComplaints.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedComplaint(item)}
                    className="hover:bg-[#FFFAF7] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#8D5961] bg-[#FAF5F1] px-1.5 py-0.5 rounded border border-[#EADBD3]">
                          #{item.id}
                        </span>
                        <p className="font-semibold text-[#443631] hover:text-[#8D5961] transition-colors">
                          {item.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#8B7D76] mt-0.5">Reported by {item.studentName} ({item.createdDate})</p>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-[#443631]">
                      <p className="font-semibold">{item.hostel || 'Rose Hostel'}</p>
                      <p className="text-[11px] text-[#8B7D76]">Room {item.room}</p>
                    </td>

                    <td className="px-5 py-3.5 text-[#51433E]">
                      {item.category}
                    </td>

                    <td className="px-5 py-3.5">
                      <StatusBadge status={item.priority} size="xs" />
                    </td>

                    <td className="px-5 py-3.5 text-[#756963]">
                      {item.assignedStaff || 'Unassigned'}
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={item.status} size="xs" />
                    </td>

                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(item)}
                        className="px-3 py-1 text-[11px] font-medium text-[#8D5961] bg-[#F5EBE6] hover:bg-[#EAD9D5] rounded-[11px] transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ComplaintDetailModal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        complaint={selectedComplaint}
      />

      <AddComplaintModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};
