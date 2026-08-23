import React from 'react';

export const Avatar = ({ src, name = 'Resident', size = 'md', className = '' }) => {
  const getInitials = (n) => {
    if (!n) return 'R';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-xs font-semibold',
    lg: 'w-12 h-12 text-sm font-semibold',
    xl: 'w-16 h-16 text-lg font-semibold',
  }[size] || 'w-10 h-10 text-xs font-semibold';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full flex-shrink-0 bg-[#F5EBE6] text-[#8D5961] border border-[#EADBD3] overflow-hidden ${sizeClasses} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};
