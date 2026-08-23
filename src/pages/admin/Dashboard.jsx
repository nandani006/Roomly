import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Building2,
  Bed,
  AlertCircle,
  CreditCard,
  ClipboardCheck,
  CalendarCheck,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { StatCard } from '../../components/common/StatCard';
import { RecentComplaintsList } from '../../components/dashboard/RecentComplaintsList';
import { PendingLeaveList } from '../../components/dashboard/PendingLeaveList';
import { ActivityTimeline } from '../../components/dashboard/ActivityTimeline';
import { formatCurrency } from '../../utils/formatters';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { metrics, complaints } = useHostel();

  const firstName = user?.name?.split(' ')[0] || 'Aanya';

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          Good morning, {firstName} 👋
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          Here's what's happening across the 4 named hostels and 28 residential floors today.
        </p>
      </div>

      {/* 2. Primary Overview Statistics Row (4 Stat Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Building2}
          title="Hostel Residences"
          value="4 Hostels"
          subtitle="28 Floors • 280 Total Rooms"
          onClick={() => navigate('/admin/rooms')}
        />

        <StatCard
          icon={Users}
          title="Total Residents"
          value={metrics.totalResidents.toLocaleString()}
          subtitle="Active enrolled residents"
          onClick={() => navigate('/admin/students')}
        />

        <StatCard
          icon={Bed}
          title="Occupancy"
          value={`${metrics.occupancyPercentage}%`}
          subtitle={`${metrics.availableBeds} beds available for allocation`}
          onClick={() => navigate('/admin/rooms')}
        />

        <StatCard
          icon={AlertCircle}
          title="Open Issues"
          value={complaints.filter((c) => c.status !== 'Resolved').length}
          subtitle="Maintenance tickets active"
          onClick={() => navigate('/admin/complaints')}
        />
      </div>

      {/* 3. Secondary Operational Quick Information Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/admin/rooms')}
          className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Available Beds</span>
            <div className="p-1.5 rounded-lg bg-[#FAF5F1] text-[#58775D]">
              <Bed className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#443631]">
            {metrics.availableBeds}
          </p>
          <p className="text-[11px] text-[#756963]">
            {metrics.totalCapacity - metrics.totalOccupiedBeds === 0 ? 'Full capacity' : 'Ready for allocation'}
          </p>
        </div>

        <div
          onClick={() => navigate('/admin/attendance')}
          className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Today's Attendance</span>
            <div className="p-1.5 rounded-lg bg-[#FAF5F1] text-[#8D5961]">
              <ClipboardCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#58775D]">
            {metrics.attendance.rate}%
          </p>
          <p className="text-[11px] text-[#756963]">
            {metrics.attendance.present} residents present
          </p>
        </div>

        <div
          onClick={() => navigate('/admin/leave')}
          className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Pending Passes</span>
            <div className="p-1.5 rounded-lg bg-[#FAF5F1] text-[#A47745]">
              <CalendarCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#443631]">
            {metrics.leaves.pending}
          </p>
          <p className="text-[11px] text-[#756963]">
            Outstation requests pending
          </p>
        </div>

        <div
          onClick={() => navigate('/admin/payments')}
          className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase font-semibold text-[#8B7D76]">Pending Dues</span>
            <div className="p-1.5 rounded-lg bg-[#FAF5F1] text-[#8D5961]">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold font-heading text-[#443631]">
            {formatCurrency(metrics.payments.pending)}
          </p>
          <p className="text-[11px] text-[#756963]">
            {metrics.payments.overdueCount} overdue accounts
          </p>
        </div>
      </div>

      {/* 4. Operational Lists Row: Recent Issues & Pending Leave Passes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <RecentComplaintsList />
        </div>
        <div className="lg:col-span-6">
          <PendingLeaveList />
        </div>
      </div>

      {/* 5. Live Audit Activity Timeline */}
      <div>
        <ActivityTimeline />
      </div>
    </div>
  );
};
