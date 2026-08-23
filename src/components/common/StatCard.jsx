import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] transition-all ${
        onClick ? 'cursor-pointer hover:border-[#EADBD3] hover-lift' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-[#8B7D76]">
          {title}
        </span>
        {Icon && (
          <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-2xl font-bold font-heading text-[#443631]">
          {value}
        </p>

        {subtitle && (
          <p className="text-xs text-[#8B7D76] mt-1">
            {subtitle}
          </p>
        )}

        {badgeText && (
          <span className="inline-block mt-2 text-[11px] font-medium text-[#8D5961] bg-[#F5EBE6] px-2 py-0.5 rounded-full">
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
};
