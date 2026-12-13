import React from 'react';

// Roomly Official Status Palette
// Success / Active / Paid: bg #E7F1E8, text #58775D
// Warning / Partial / Leave: bg #F6EAD7, text #A47745
// Pending / Negative / Inactive / Danger: bg #F1DDDD, text #9A5D64

const STATUS_CONFIG = {
  // Success Group
  'Paid': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Fully Paid': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Active': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Present': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Available': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Approved': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Resolved': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Low': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },
  'Normal': { bg: 'bg-[#E7F1E8]', text: 'text-[#58775D]', dot: 'bg-[#58775D]' },

  // Warning Group (Partial, Partially Paid, Due Soon, Leave, In Progress, Medium)
  'In Progress': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Partially Occupied': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Partial': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Partially Paid': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Payment Partially Completed': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Upcoming Due Date': { bg: 'bg-[#F5EBE6]', text: 'text-[#8D5961]', dot: 'bg-[#8D5961]' },
  'Due Soon': { bg: 'bg-[#FBF0D9]', text: 'text-[#B26B1F]', dot: 'bg-[#B26B1F]' },
  'Fee Due Soon': { bg: 'bg-[#FBF0D9]', text: 'text-[#B26B1F]', dot: 'bg-[#B26B1F]' },
  'Medium': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'On Leave': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Late': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Occupied': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },
  'Maintenance': { bg: 'bg-[#F6EAD7]', text: 'text-[#A47745]', dot: 'bg-[#A47745]' },

  // Pending / Danger Group (Pending, Overdue, Urgent, High, Absent, Rejected, Inactive)
  'Pending': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Open': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Overdue': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Payment Overdue': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Urgent': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'High': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Absent': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Rejected': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Inactive': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
  'Full': { bg: 'bg-[#F1DDDD]', text: 'text-[#9A5D64]', dot: 'bg-[#9A5D64]' },
};

export const StatusBadge = ({ status = 'Active', size = 'sm', showDot = true }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['Active'];

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-[10px]',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs font-medium',
  }[size] || 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full ${config.bg} ${config.text} ${sizeClasses}`}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot} flex-shrink-0 opacity-80`} />
      )}
      <span>{status}</span>
    </span>
  );
};
