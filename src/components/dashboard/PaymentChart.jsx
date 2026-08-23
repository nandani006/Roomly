import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useHostel } from '../../context/HostelContext';
import { formatCurrency } from '../../utils/formatters';

export const PaymentChart = () => {
  const { metrics } = useHostel();

  const collected = metrics?.payments?.collected || 1080000;
  const pending = metrics?.payments?.pending || 140000;
  const overdue = metrics?.payments?.overdue || 30000;

  const data = [
    { name: 'Collected', value: collected, color: '#6F8F80' },
    { name: 'Pending', value: pending, color: '#D8C7A8' },
    { name: 'Overdue', value: overdue, color: '#C98F78' },
  ];

  return (
    <div className="bg-card dark:bg-darkCard border border-ink-900/[0.06] dark:border-darkBorder rounded-3xl p-6 shadow-subtle space-y-4 flex flex-col justify-between">
      <div>
        <h3 className="text-sm font-bold text-ink-900 dark:text-cream-50 font-heading">
          Fee Realization
        </h3>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
          Semester accommodation & dining collections
        </p>
      </div>

      <div className="h-44 w-full relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={52}
              outerRadius={72}
              paddingAngle={4}
              dataKey="value"
              stroke="transparent"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(val) => formatCurrency(Number(val))}
              contentStyle={{
                backgroundColor: '#FFFEFB',
                borderRadius: '16px',
                border: '1px solid rgba(41, 42, 38, 0.1)',
                fontSize: '12px',
                boxShadow: '0 8px 24px -4px rgba(41, 42, 38, 0.08)'
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs font-bold text-ink-900 dark:text-cream-50 font-heading">
            86.4%
          </span>
          <span className="text-[9px] text-ink-400 font-medium">Realized</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-ink-900/[0.04] dark:border-darkBorder text-center">
        <div>
          <span className="text-[10px] text-ink-400 block font-medium">Collected</span>
          <span className="text-xs font-bold text-sage-700 dark:text-sage-300">
            {formatCurrency(collected, true)}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-ink-400 block font-medium">Pending</span>
          <span className="text-xs font-bold text-sand-500 dark:text-sand-300">
            {formatCurrency(pending, true)}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-ink-400 block font-medium">Overdue</span>
          <span className="text-xs font-bold text-clay-600 dark:text-clay-400">
            {formatCurrency(overdue, true)}
          </span>
        </div>
      </div>
    </div>
  );
};
