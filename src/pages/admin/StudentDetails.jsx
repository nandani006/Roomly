import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Mail,
  Phone,
  Calendar,
  Building2,
  CreditCard,
  ClipboardCheck,
  Wrench,
  User,
  Printer,
  Bed
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EditStudentModal } from '../../components/students/EditStudentModal';
import { PaymentReceiptModal } from '../../components/payments/PaymentReceiptModal';
import { ComplaintDetailModal } from '../../components/complaints/ComplaintDetailModal';
import { LeaveDetailModal } from '../../components/leave/LeaveDetailModal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { students, rooms, payments, complaints, leaveRequests } = useHostel();

  const basePrefix = role === 'warden' ? '/warden' : '/admin';

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedLeave, setSelectedLeave] = useState(null);

  // Find student by ID
  const student = students.find((s) => s.id === id) || students[0];
  if (!student) {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-lg font-bold font-heading text-[#443631]">Resident not found.</h2>
        <button
          onClick={() => navigate(`${basePrefix}/students`)}
          className="btn-primary"
        >
          Back to Residents
        </button>
      </div>
    );
  }

  // Room & roommates
  const studentHostel = student.hostel || student.block || 'Rose Hostel';
  const studentRoom = rooms.find(
    (r) =>
      r.hostel === studentHostel &&
      (r.roomNumber === student.room || r.id === student.room || r.id === `rose-${student.room}` || r.id === `${student.hostelId?.toLowerCase()}-${student.room}`)
  );
  const roommates = studentRoom
    ? studentRoom.beds.filter((b) => b.status === 'Occupied' && b.residentId && b.residentId !== student.id)
    : [];

  // Related records
  const studentPayments = payments.filter((p) => p.studentId === student.id || p.studentName === student.name);
  const studentComplaints = complaints.filter((c) => c.studentId === student.id || c.studentName === student.name);
  const studentLeaves = leaveRequests.filter((l) => l.studentId === student.id || l.studentName === student.name);

  const tabs = [
    { id: 'overview', label: 'Profile', icon: User },
    { id: 'room', label: 'Room & Roommates', icon: Building2 },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'payments', label: `Payments (${studentPayments.length})`, icon: CreditCard },
    { id: 'complaints', label: `Issues (${studentComplaints.length})`, icon: Wrench },
    { id: 'leave', label: `Leave (${studentLeaves.length})`, icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      {/* Top back navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(`${basePrefix}/students`)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8B7D76] hover:text-[#443631] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Residents
        </button>

        <button
          type="button"
          onClick={() => setIsEditModalOpen(true)}
          className="btn-primary flex items-center gap-1.5"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Main Resident Header Card */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Avatar src={student.avatar} name={student.name} size="xl" />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold font-heading text-[#443631]">
                  {student.name}
                </h1>
                <StatusBadge status={student.status} size="xs" />
                <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-lg bg-[#FAF5F1] text-[#8D5961] border border-[#EADBD3]">
                  {student.id}
                </span>
              </div>
              <p className="text-xs text-[#756963] mt-1">
                {student.course} • {student.year} • {studentHostel} (Floor {student.floor || 1}, Room {student.room || 'Unassigned'})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 text-xs text-[#756963]">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#8D5961]" /> {student.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#8D5961]" /> {student.phone}
            </span>
          </div>
        </div>

        {/* 4 Summary Stat Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#EEE4DD]">
          <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B7D76]">Hostel & Room</span>
            <p className="text-base font-bold font-heading text-[#443631] mt-0.5">
              Room {student.room || 'TBD'}
            </p>
            <span className="text-[11px] text-[#756963]">{studentHostel} · Fl {student.floor || 1}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B7D76]">Bed Allocation</span>
            <p className="text-base font-bold font-heading text-[#8D5961] mt-0.5">
              Bed {student.bed || '1'}
            </p>
            <span className="text-[11px] text-[#756963]">{student.roomType || '4 Seater'}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B7D76]">Attendance</span>
            <p className="text-base font-bold font-heading text-[#58775D] mt-0.5">
              {student.attendance}%
            </p>
            <span className="text-[11px] text-[#756963]">Good Standing</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B7D76]">Fee Status</span>
            <div className="mt-1">
              <StatusBadge status={student.feeStatus} size="xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 border-b border-[#EEE4DD] overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-[11px] transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#8D5961] text-white shadow-xs'
                  : 'text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Personal Information
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Full Name</span>
                <span className="font-medium text-[#443631]">{student.name}</span>
              </div>
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Gender</span>
                <span className="font-medium text-[#443631]">{student.gender || 'Male'}</span>
              </div>
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Date of Birth</span>
                <span className="font-medium text-[#443631]">{formatDate(student.dob) || '14 May 2003'}</span>
              </div>
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Admission Date</span>
                <span className="font-medium text-[#443631]">{formatDate(student.admissionDate)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Parent & Guardian Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Guardian Name</span>
                <span className="font-medium text-[#443631]">{student.guardianName || 'Sunil Sharma'}</span>
              </div>
              <div>
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Relationship</span>
                <span className="font-medium text-[#443631]">{student.guardianRelation || 'Father'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[#8B7D76] block text-[10px] uppercase font-semibold">Emergency Phone</span>
                <span className="font-medium text-[#8D5961] font-mono">{student.guardianPhone || '+91 98765 00001'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Room & Roommates */}
      {activeTab === 'room' && (
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-[#443631]">
                {studentHostel} · Room {student.room}
              </h3>
              <p className="text-xs text-[#8B7D76]">Floor {student.floor || 1} • {student.roomType || '4 Seater'} Plan</p>
            </div>
            {studentRoom && (
              <button
                onClick={() => navigate(`${basePrefix}/rooms/${studentRoom.id}`)}
                className="text-xs font-semibold text-[#8D5961] hover:underline"
              >
                Open Room Map →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            {roommates.length === 0 ? (
              <div className="col-span-3 p-6 text-center text-xs text-[#8B7D76]">
                No roommates assigned currently in this room.
              </div>
            ) : (
              roommates.map((rm) => (
                <div
                  key={rm.bedId}
                  onClick={() => rm.residentId && navigate(`${basePrefix}/students/${rm.residentId}`)}
                  className="p-4 rounded-xl border border-[#EEE4DD] bg-[#FAF5F1] hover:bg-[#F5EBE6] transition-colors cursor-pointer flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-white text-[#8D5961] font-bold flex items-center justify-center text-xs border border-[#EADBD3]">
                    Bed {rm.bedId}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#443631]">{rm.residentName}</p>
                    <p className="text-[10px] text-[#8B7D76]">{rm.course}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab Content 3: Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
          <h3 className="text-base font-bold font-heading text-[#443631]">
            Attendance Summary
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-lg font-bold font-heading text-[#58775D] block">26</span>
              <span className="text-[#8B7D76] text-[11px]">Days Present</span>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-lg font-bold font-heading text-[#9A5D64] block">2</span>
              <span className="text-[#8B7D76] text-[11px]">Days Absent</span>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-lg font-bold font-heading text-[#A47745] block">3</span>
              <span className="text-[#8B7D76] text-[11px]">Leaves</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 4: Payments */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
          <div className="p-5 border-b border-[#EEE4DD] flex items-center justify-between bg-[#FAF5F1]">
            <h3 className="text-sm font-bold font-heading text-[#443631]">
              Fee Invoices & Receipts
            </h3>
            <span className="text-xs text-[#8B7D76]">{studentPayments.length} records</span>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px]">
              <tr>
                <th className="px-5 py-3">Fee Type</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE4DD]/60">
              {studentPayments.map((p) => (
                <tr key={p.id} className="hover:bg-[#FFFAF7]">
                  <td className="px-5 py-3 font-medium text-[#443631]">{p.feeType}</td>
                  <td className="px-5 py-3 font-semibold text-[#443631]">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-3 text-[#756963]">{formatDate(p.dueDate)}</td>
                  <td className="px-5 py-3 text-center">
                    <StatusBadge status={p.status} size="xs" />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(p)}
                      className="px-2.5 py-1 text-[11px] font-medium text-[#8D5961] bg-[#F5EBE6] hover:bg-[#EAD9D5] rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Receipt</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab Content 5: Complaints */}
      {activeTab === 'complaints' && (
        <div className="space-y-3">
          {studentComplaints.length === 0 ? (
            <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-8 text-center text-xs text-[#8B7D76]">
              No maintenance tickets filed.
            </div>
          ) : (
            studentComplaints.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedComplaint(c)}
                className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] cursor-pointer flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <h4 className="font-semibold text-[#443631]">
                    #{c.id} — {c.title}
                  </h4>
                  <p className="text-[11px] text-[#8B7D76] mt-0.5">
                    Category: {c.category} • Room: {c.hostel || studentHostel} Room {c.room}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={c.priority} size="xs" />
                  <StatusBadge status={c.status} size="xs" />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab Content 6: Leave */}
      {activeTab === 'leave' && (
        <div className="space-y-3">
          {studentLeaves.length === 0 ? (
            <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-8 text-center text-xs text-[#8B7D76]">
              No leave applications on record.
            </div>
          ) : (
            studentLeaves.map((l) => (
              <div
                key={l.id}
                onClick={() => setSelectedLeave(l)}
                className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] cursor-pointer flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <h4 className="font-semibold text-[#443631]">
                    {formatDate(l.from)} → {formatDate(l.to)} ({l.duration})
                  </h4>
                  <p className="text-[11px] text-[#8B7D76] mt-0.5">
                    Reason: {l.reason}
                  </p>
                </div>
                <StatusBadge status={l.status} size="xs" />
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      <EditStudentModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        student={student}
      />

      <PaymentReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
      />

      <ComplaintDetailModal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        complaint={selectedComplaint}
      />

      <LeaveDetailModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeave(null)}
        request={selectedLeave}
      />
    </div>
  );
};
