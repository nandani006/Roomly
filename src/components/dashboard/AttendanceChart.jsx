import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const data = [
  { day: 'Mon', rate: 91 },
  { day: 'Tue', rate: 94 },
  { day: 'Wed', rate: 90 },
  { day: 'Thu', rate: 93 },
  { day: 'Fri', rate: 92 },
  { day: 'Sat', rate: 86 },
  { day: 'Sun', rate: 88 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#EEE4DD] rounded-xl p-2.5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] text-xs">
        <p className="font-semibold text-[#443631]">{label}</p>
        <p className="text-[#8D5961] font-medium mt-0.5">
          Attendance: {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export const AttendanceChart = () => {
  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-[#443631]">
            Weekly Attendance
          </h3>
          <p className="text-xs text-[#8B7D76] mt-0.5">
            Daily roll-call percentage this week
          </p>
        </div>

        <span className="text-xs font-semibold text-[#58775D] bg-[#E7F1E8] px-2.5 py-0.5 rounded-full">
          91.5% Avg
        </span>
      </div>

      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEE4DD" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#8B7D76' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#8B7D76' }}
              domain={[70, 100]}
              unit="%"
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="rate"
              fill="#8D5961"
              radius={[6, 6, 0, 0]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
