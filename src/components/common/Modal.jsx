import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 backdrop-blur-warm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div
        className={`relative z-10 w-full ${maxWidth} bg-white border border-[#EEE4DD] rounded-[19px] shadow-[0_30px_80px_rgba(68,54,49,0.22)] overflow-hidden transition-all animate-scale-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || subtitle) && (
          <div className="px-6 py-5 border-b border-[#EEE4DD] flex items-start justify-between bg-[#FAF5F1]">
            <div>
              {title && (
                <h2 className="text-xl font-bold font-heading text-[#443631]">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-[#8B7D76] mt-0.5 font-sans">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#8B7D76] hover:text-[#443631] hover:bg-[#F5EBE6] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-6 text-sm text-[#51433E]">
          {children}
        </div>
      </div>
    </div>
  );
};
