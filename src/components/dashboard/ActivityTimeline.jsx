import React from 'react';
import { Clock, CheckCircle2, UserPlus, CreditCard, Wrench, CalendarCheck } from 'lucide-react';

const activities = [
  { id: 1, icon: UserPlus, title: 'Bed Allocated', desc: 'Rahul Sharma assigned to Bed 01 in Room A-203', time: '10 mins ago' },
  { id: 2, icon: CalendarCheck, title: 'Gate Pass Approved', desc: 'Priya Mehta outstation leave approved by Warden', time: '42 mins ago' },
  { id: 3, icon: Wrench, title: 'Maintenance Dispatched', desc: 'Electrician Suresh assigned to Room A-203 AC unit', time: '2 hours ago' },
  { id: 4, icon: CreditCard, title: 'Fee Payment Received', desc: '₹45,000 received for Semester Fee (Aman Verma)', time: '4 hours ago' },
  { id: 5, icon: CheckCircle2, title: 'Roll-Call Completed', desc: 'Morning attendance verified across all 4 residential blocks', time: 'Today, 08:30 AM' },
];

export const ActivityTimeline = () => {
  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-[#443631]">
            Recent Activity
          </h3>
          <p className="text-xs text-[#8B7D76] mt-0.5">
            Audit log of hostel events and resident updates
          </p>
        </div>
        <span className="text-[11px] text-[#8B7D76] flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[#8D5961]" /> Live
        </span>
      </div>

      <div className="space-y-3 pt-1">
        {activities.map((act) => {
          const Icon = act.icon;
          return (
            <div key={act.id} className="flex items-start gap-3 text-xs">
              <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961] flex-shrink-0 border border-[#EEE4DD]">
                <Icon className="w-3.5 h-3.5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#443631] truncate">{act.title}</p>
                  <span className="text-[10px] text-[#A0928C] flex-shrink-0">{act.time}</span>
                </div>
                <p className="text-[11px] text-[#756963] line-clamp-1 mt-0.5">{act.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
