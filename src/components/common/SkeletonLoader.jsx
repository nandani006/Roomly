import React from 'react';

export const SkeletonLoader = ({ type = 'table', count = 5 }) => {
  if (type === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div className="w-8 h-8 rounded-lg bg-slate-300 dark:bg-slate-700"></div>
              <div className="w-12 h-4 rounded-full bg-slate-300 dark:bg-slate-700"></div>
            </div>
            <div className="space-y-2">
              <div className="w-24 h-6 rounded bg-slate-300 dark:bg-slate-700"></div>
              <div className="w-16 h-3 rounded bg-slate-300 dark:bg-slate-700"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="h-80 bg-slate-100 dark:bg-slate-800/60 rounded-2xl p-6 flex flex-col justify-between animate-pulse">
        <div className="w-48 h-6 rounded bg-slate-200 dark:bg-slate-700 mb-4"></div>
        <div className="flex-1 flex items-end gap-4 pb-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-t-lg"
              style={{ height: `${30 + (i % 4) * 20}%` }}
            ></div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Table skeleton
  return (
    <div className="w-full space-y-3 animate-pulse">
      <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="h-14 bg-slate-100 dark:bg-slate-850 dark:bg-slate-800/40 rounded-xl w-full flex items-center px-4 justify-between gap-4">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700"></div>
          <div className="w-32 h-4 rounded bg-slate-200 dark:bg-slate-700"></div>
          <div className="w-20 h-4 rounded bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
          <div className="w-16 h-6 rounded-full bg-slate-200 dark:bg-slate-700"></div>
          <div className="w-12 h-4 rounded bg-slate-200 dark:bg-slate-700"></div>
        </div>
      ))}
    </div>
  );
};
