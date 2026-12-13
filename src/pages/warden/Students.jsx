import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { AddStudentModal } from '../../components/students/AddStudentModal';
import { EditStudentModal } from '../../components/students/EditStudentModal';

export const Students = () => {
  const navigate = useNavigate();
  const { students } = useHostel();

  const basePrefix = '/warden';

  const [searchQuery, setSearchQuery] = useState('');
  const [hostelFilter, setHostelFilter] = useState('All');
  const [feeFilter, setFeeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.room && String(s.room).toLowerCase().includes(q)) ||
        (s.hostel && s.hostel.toLowerCase().includes(q)) ||
        (s.course && s.course.toLowerCase().includes(q));

      const studentHostel = s.hostel || s.block || '';
      const matchesHostel = hostelFilter === 'All' || studentHostel === hostelFilter;
      const matchesFee = feeFilter === 'All' || s.feeStatus === feeFilter;
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;

      return matchesSearch && matchesHostel && matchesFee && matchesStatus;
    });
  }, [students, searchQuery, hostelFilter, feeFilter, statusFilter]);

  // Paginate
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, currentPage, pageSize]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setHostelFilter('All');
    setFeeFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Residents
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Directory of {students.length.toLocaleString()} enrolled student residents across all 4 named hostel buildings.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-1.5 shadow-subtle"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resident</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
            <input
              type="text"
              placeholder="Search by name, ID (e.g. ST1024), room (e.g. 203), or course..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Hostel filter */}
          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={hostelFilter}
              onChange={(e) => {
                setHostelFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Hostels</option>
              <option value="Rose Hostel">Rose Hostel</option>
              <option value="Maple Hostel">Maple Hostel</option>
              <option value="Nightingale Hostel">Nightingale Hostel</option>
              <option value="Bloom Hostel">Bloom Hostel</option>
            </select>
          </div>

          {/* Fee filter */}
          <div>
            <select
              className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={feeFilter}
              onChange={(e) => {
                setFeeFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Fee Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {/* Residents Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        {filteredStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No residents found"
            description="No resident profiles matched your search or filter criteria."
            actionText="Clear All Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px] tracking-wider">
                  <th className="px-5 py-3.5">Resident</th>
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Hostel & Floor</th>
                  <th className="px-5 py-3.5">Room & Bed</th>
                  <th className="px-5 py-3.5 text-center">Attendance</th>
                  <th className="px-5 py-3.5 text-center">Fee Status</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4DD]/60">
                {paginatedStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-[#FFFAF7] transition-colors cursor-pointer"
                    onClick={() => navigate(`${basePrefix}/students/${student.id}`)}
                  >
                    {/* Resident Info with Initials Avatar (No Photos) */}
                    <td className="px-5 py-3.5 font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} size="sm" />
                        <div>
                          <p className="font-semibold text-[#443631] hover:text-[#8D5961] transition-colors">
                            {student.name}
                          </p>
                          <p className="text-[11px] text-[#8B7D76]">{student.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* ID */}
                    <td className="px-5 py-3.5 font-mono text-[#8D5961] font-medium">
                      {student.id}
                    </td>

                    {/* Course */}
                    <td className="px-5 py-3.5 text-[#51433E]">
                      <p className="font-medium truncate max-w-[150px]">{student.course}</p>
                      <p className="text-[10px] text-[#8B7D76]">{student.year}</p>
                    </td>

                    {/* Hostel & Floor */}
                    <td className="px-5 py-3.5 text-[#51433E]">
                      {student.room ? (
                        <>
                          <p className="font-medium">{student.hostel || student.block || 'Rose Hostel'}</p>
                          <p className="text-[10px] text-[#8B7D76]">Floor {student.floor || 1}</p>
                        </>
                      ) : (
                        <p className="text-[#A0928C] italic text-[11px]">Not Allocated</p>
                      )}
                    </td>

                    {/* Room & Bed */}
                    <td className="px-5 py-3.5">
                      {student.room ? (
                        <span className="font-semibold text-[#443631]">
                          Room {student.room}{' '}
                          {student.bed && (
                            <span className="text-[11px] text-[#8D5961] font-normal">
                              (Bed {student.bed})
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-[#A0928C] italic text-[11px]">Room Not Allocated</span>
                      )}
                    </td>

                    {/* Attendance */}
                    <td className="px-5 py-3.5 text-center">
                      <span className="font-semibold text-[#443631]">
                        {student.attendance}%
                      </span>
                    </td>

                    {/* Fee Status */}
                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={student.feeStatus} size="xs" />
                    </td>

                    {/* Status */}
                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={student.status} size="xs" />
                    </td>

                    {/* Non-destructive Actions (View, Edit only. NO DELETE) */}
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`${basePrefix}/students/${student.id}`)}
                          title="View Profile"
                          className="p-1.5 rounded-lg text-[#8B7D76] hover:text-[#8D5961] hover:bg-[#F5EBE6] transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setStudentToEdit(student)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-[#8B7D76] hover:text-[#8D5961] hover:bg-[#F5EBE6] transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredStudents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Modals */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <EditStudentModal
        isOpen={!!studentToEdit}
        onClose={() => setStudentToEdit(null)}
        student={studentToEdit}
      />
    </div>
  );
};
