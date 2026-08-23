import React, { useState, useMemo } from 'react';
import {
  Search,
  UserCheck,
  UserX,
  CalendarCheck
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';

const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const Attendance = () => {
  const { students, attendance, updateAttendanceStatus } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [hostelFilter, setHostelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);

  // Format selected date cleanly for display (e.g. "24 August 2026")
  const formattedDisplayDate = useMemo(() => {
    try {
      const parts = selectedDate.split('-');
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  // Calculate dynamic stats based on selected hostel filter
  const hostelStudents = useMemo(() => {
    if (hostelFilter === 'All') return students;
    return students.filter((s) => (s.hostel || s.block) === hostelFilter);
  }, [students, hostelFilter]);

  const hostelAttendance = useMemo(() => {
    if (hostelFilter === 'All') return attendance;
    return attendance.filter((a) => (a.hostel || a.block) === hostelFilter);
  }, [attendance, hostelFilter]);

  const totalResidentsCount = hostelStudents.length;
  const presentCount = hostelAttendance.filter((a) => a.status === 'Present').length;
  const absentCount = hostelAttendance.filter((a) => a.status === 'Absent').length;
  const onLeaveCount = hostelAttendance.filter((a) => a.status === 'On Leave').length;

  const attendanceRate = totalResidentsCount > 0
    ? ((presentCount / totalResidentsCount) * 100).toFixed(1)
    : (hostelAttendance.length > 0 ? ((presentCount / hostelAttendance.length) * 100).toFixed(1) : '0.0');

  // Filter attendance records for roster table
  const filteredAttendance = useMemo(() => {
    return attendance.filter((a) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentId.toLowerCase().includes(q) ||
        (a.room && String(a.room).toLowerCase().includes(q));

      const studentHostel = a.hostel || a.block || '';
      const matchesHostel = hostelFilter === 'All' || studentHostel === hostelFilter;
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;

      return matchesSearch && matchesHostel && matchesStatus;
    });
  }, [attendance, searchQuery, hostelFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* 1. Header with Clean Current Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Attendance
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Daily roll-call attendance logs and hostel residence check-ins.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] shadow-xs">
            <span className="font-semibold text-[#8D5961]">{formattedDisplayDate}</span>
            <input
              type="date"
              className="bg-transparent text-[#51433E] focus:outline-none cursor-pointer text-xs"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 2. Dynamic Summary Overview Cards (Present Rate, Absent, On Leave) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Attendance Rate</span>
            <div className="p-1.5 rounded-lg bg-[#E7F1E8] text-[#58775D]">
              <UserCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#58775D]">
            {attendanceRate}%
          </p>
          <span className="text-[11px] text-[#756963] block">
            {presentCount} of {totalResidentsCount} residents present
          </span>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Absent Count</span>
            <div className="p-1.5 rounded-lg bg-[#F1DDDD] text-[#9A5D64]">
              <UserX className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#9A5D64]">
            {absentCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Unexcused absences
          </span>
        </div>

        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">On Approved Leave</span>
            <div className="p-1.5 rounded-lg bg-[#F6EAD7] text-[#A47745]">
              <CalendarCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#A47745]">
            {onLeaveCount}
          </p>
          <span className="text-[11px] text-[#756963] block">
            Outstation gate passes
          </span>
        </div>
      </div>

      {/* 3. Search & Filter Ribbon */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-4 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
            <input
              type="text"
              placeholder="Search resident, ID, or room..."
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present Only</option>
              <option value="Absent">Absent Only</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Roll-Call Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        <div className="p-5 border-b border-[#EEE4DD] flex items-center justify-between bg-[#FAF5F1]">
          <h3 className="text-sm font-bold font-heading text-[#443631]">
            Daily Roll-Call Roster ({filteredAttendance.length} Residents)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3">Resident</th>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Hostel & Room</th>
                <th className="px-5 py-3">Recorded Time</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Attendance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE4DD]/60">
              {filteredAttendance.map((item) => (
                <tr key={item.studentId} className="hover:bg-[#FFFAF7] transition-colors">
                  <td className="px-5 py-3.5 font-medium text-[#443631]">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={item.studentName} size="xs" />
                      <span>{item.studentName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#8D5961]">{item.studentId}</td>
                  <td className="px-5 py-3.5 text-[#51433E]">
                    {item.hostel || item.block} • Room {item.room}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#8B7D76]">{item.checkInTime}</td>
                  <td className="px-5 py-3.5 text-center">
                    <StatusBadge status={item.status} size="xs" />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1 p-1 bg-[#FAF5F1] border border-[#EEE4DD] rounded-xl">
                      {['Present', 'Absent', 'On Leave'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateAttendanceStatus(item.studentId, st)}
                          className={`px-2 py-0.5 text-[10px] font-medium rounded-lg transition-all ${
                            item.status === st
                              ? st === 'Present'
                                ? 'bg-[#E7F1E8] text-[#58775D] font-bold shadow-xs'
                                : st === 'Absent'
                                ? 'bg-[#F1DDDD] text-[#9A5D64] font-bold shadow-xs'
                                : 'bg-[#F6EAD7] text-[#A47745] font-bold shadow-xs'
                              : 'text-[#756963] hover:text-[#443631]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

