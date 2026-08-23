import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const data = [
  { month: 'Mar', occupancy: 82 },
  { month: 'Apr', occupancy: 85 },
  { month: 'May', occupancy: 88 },
  { month: 'Jun', occupancy: 78 },
  { month: 'Jul', occupancy: 91 },
  { month: 'Aug', occupancy: 92 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#EEE4DD] rounded-xl p-3 shadow-[0_8px_20px_rgba(88,67,59,0.06)] text-xs">
        <p className="font-semibold text-[#443631]">{label} Term</p>
        <p className="text-[#8D5961] font-medium mt-0.5">
          Occupancy: {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export const OccupancyChart = () => {
  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-[#443631]">
            Occupancy Trend
          </h3>
          <p className="text-xs text-[#8B7D76] mt-0.5">
            Average semester bed occupancy
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#756963]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8D5961]"></span>
          <span>Occupancy Rate</span>
        </div>
      </div>

      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="roseOccupancyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8D5961" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#8D5961" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEE4DD" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#8B7D76' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#8B7D76' }}
              domain={[60, 100]}
              unit="%"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="occupancy"
              stroke="#8D5961"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#roseOccupancyGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
