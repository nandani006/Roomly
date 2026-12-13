import React, { useState, useEffect } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';
import { Avatar } from '../common/Avatar';
import { UserCheck } from 'lucide-react';

export const BedAllocationModal = ({ isOpen, onClose, room, bed }) => {
  const { students, allocateBed } = useHostel();

  const candidateStudents = students.filter(
    (s) => !s.room || s.room === 'Unassigned' || s.room === ''
  );
  const displayStudents = candidateStudents.length > 0 ? candidateStudents : students.slice(0, 10);

  const [selectedStudentId, setSelectedStudentId] = useState(
    displayStudents[0]?.id || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedStudentId(displayStudents[0]?.id || '');
      setIsSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, bed?.bedId]);

  const handleAllocate = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (room && bed && selectedStudentId) {
        allocateBed(room.id || room.roomNumber, bed.bedId, selectedStudentId);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!room || !bed) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Bed ${bed.bedId} in Room ${room.roomNumber}`}
      subtitle={`${room.hostel || room.block} • Floor ${room.floor}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleAllocate} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#443631] mb-2">
            Select Resident
          </label>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {displayStudents.map((s) => (
              <label
                key={s.id}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedStudentId === s.id
                    ? 'border-[#8D5961] bg-[#F5EBE6]'
                    : 'border-[#EEE4DD] bg-[#FAF5F1] hover:bg-[#F5EBE6]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="selectedStudent"
                    checked={selectedStudentId === s.id}
                    onChange={() => setSelectedStudentId(s.id)}
                    className="text-[#8D5961] focus:ring-[#8D5961]"
                  />
                  <Avatar name={s.name} size="sm" />
                  <div>
                    <p className="text-xs font-semibold text-[#443631]">{s.name}</p>
                    <p className="text-[10px] text-[#8B7D76] font-mono">{s.id}</p>
                  </div>
                </div>

                <span className="text-[10px] font-medium text-[#8D5961]">
                  {s.room ? `From ${s.room}` : 'Unassigned'}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !selectedStudentId}
            className="btn-primary flex items-center gap-1.5 shadow-subtle disabled:opacity-60"
          >
            <UserCheck className="w-4 h-4" />
            <span>{isSubmitting ? 'Assigning...' : 'Confirm Assignment'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
