import React from 'react';

export const PageLoader = ({ label = 'Loading Roomly workspace...' }) => {
  return (
    <div
      className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] px-8 py-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col items-center gap-3">
        <div
          className="w-9 h-9 rounded-full border-[3px] border-[#EAD9D5] border-t-[#8D5961] animate-spin"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-bold font-heading text-[#443631]">Roomly</p>
          <p className="text-xs text-[#8B7D76] mt-0.5">{label}</p>
        </div>
      </div>
    </div>
  );
};
