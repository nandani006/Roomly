import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Modal } from './Modal';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-2xl flex-shrink-0 ${
              isDangerous
                ? 'bg-[#F1DDDD] text-[#9A5D64]'
                : 'bg-[#F5EBE6] text-[#8D5961]'
            }`}
          >
            <AlertCircle className="w-5 h-5" />
          </div>

          <div>
            <h3 className="text-lg font-bold font-heading text-[#443631]">
              {title}
            </h3>
            <p className="text-xs text-[#756963] mt-1 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-[11px] text-white transition-colors ${
              isDangerous
                ? 'bg-[#9A5D64] hover:bg-[#7C4D55]'
                : 'bg-[#8D5961] hover:bg-[#7C4D55]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};
