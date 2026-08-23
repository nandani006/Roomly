import React from 'react';

export const EmptyState = ({
  icon: Icon,
  title = 'No records found',
  description = 'Everything looks good.',
  actionText,
  onAction,
}) => {
  return (
    <div className="p-10 text-center space-y-3">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F5EBE6] text-[#8D5961] flex items-center justify-center mx-auto border border-[#EADBD3]">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold font-heading text-[#443631]">
        {title}
      </h3>
      <p className="text-xs text-[#8B7D76] max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="btn-primary"
          >
            {actionText}
          </button>
        </div>
      )}
    </div>
  );
};
