import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const StudentAttendance = () => {
  const { user } = useAuth();
  const { attendance } = useHostel();

  const studentName = user?.name || 'Rahul Sharma';
  const myRecords = attendance.filter(
    (a) => a.studentName === studentName || a.studentId === 'ST1024'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          My Attendance
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          Biometric attendance record and compliance.
        </p>
      </div>

      {/* 3 Summary Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-xs text-[#8B7D76]">Overall Rate</span>
          <p className="text-2xl font-bold font-heading text-[#58775D] mt-1">94%</p>
          <span className="text-xs text-[#8B7D76] mt-0.5 block">Above 75% mandatory requirement</span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-xs text-[#8B7D76]">Days Present</span>
          <p className="text-2xl font-bold font-heading text-[#443631] mt-1">26 Days</p>
          <span className="text-xs text-[#8B7D76] mt-0.5 block">This semester</span>
        </div>

        <div className="p-5 rounded-[18px] bg-white border border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <span className="text-xs text-[#8B7D76]">Approved Leaves</span>
          <p className="text-2xl font-bold font-heading text-[#A47745] mt-1">4 Days</p>
          <span className="text-xs text-[#8B7D76] mt-0.5 block">Warden approved outstation passes</span>
        </div>
      </div>

      {/* Recent Attendance Log Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        <div className="p-5 border-b border-[#EEE4DD] flex items-center justify-between bg-[#FAF5F1]">
          <h3 className="text-sm font-bold font-heading text-[#443631]">
            Recent Roll-Call Log
          </h3>
          <span className="text-xs text-[#8B7D76]">Biometric Check-In</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px]">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Hostel & Room</th>
                <th className="px-5 py-3">Check-In Time</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE4DD]/60">
              <tr className="hover:bg-[#FFFAF7]">
                <td className="px-5 py-3.5 font-medium text-[#443631]">23 Aug 2026</td>
                <td className="px-5 py-3.5 text-[#51433E]">Rose Hostel • Room 203</td>
                <td className="px-5 py-3.5 font-mono text-[#8B7D76]">08:15 AM</td>
                <td className="px-5 py-3.5 text-right">
                  <StatusBadge status="Present" size="xs" />
                </td>
              </tr>
              <tr className="hover:bg-[#FFFAF7]">
                <td className="px-5 py-3.5 font-medium text-[#443631]">22 Aug 2026</td>
                <td className="px-5 py-3.5 text-[#51433E]">Rose Hostel • Room 203</td>
                <td className="px-5 py-3.5 font-mono text-[#8B7D76]">08:20 AM</td>
                <td className="px-5 py-3.5 text-right">
                  <StatusBadge status="Present" size="xs" />
                </td>
              </tr>
              <tr className="hover:bg-[#FFFAF7]">
                <td className="px-5 py-3.5 font-medium text-[#443631]">21 Aug 2026</td>
                <td className="px-5 py-3.5 text-[#51433E]">Rose Hostel • Room 203</td>
                <td className="px-5 py-3.5 font-mono text-[#8B7D76]">08:10 AM</td>
                <td className="px-5 py-3.5 text-right">
                  <StatusBadge status="Present" size="xs" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
