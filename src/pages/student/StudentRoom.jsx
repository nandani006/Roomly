import React, { useState, useMemo } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { AddComplaintModal } from '../../components/complaints/AddComplaintModal';
import { Bed, Wrench } from 'lucide-react';

export const StudentRoom = () => {
  const { students, rooms } = useHostel();
  const { user } = useAuth();
  const [isReportIssueOpen, setIsReportIssueOpen] = useState(false);

  const studentId = user?.studentId || user?.id || '';
  const liveStudent = useMemo(
    () =>
      students.find(
        (s) =>
          s.id === studentId ||
          (user?.email && (s.email || '').toLowerCase() === user.email.toLowerCase())
      ) ||
      user ||
      {},
    [students, studentId, user]
  );

  const hasRoom = Boolean(liveStudent.room);
  const studentHostel = hasRoom ? (liveStudent.hostel || 'Rose Hostel') : 'Room Not Allocated';
  const studentFloor = liveStudent.floor || 1;
  const studentRoomNumber = liveStudent.room;
  const studentBed = liveStudent.bed || null;

  const room = useMemo(() => {
    if (!studentRoomNumber) return null;
    return (
      rooms.find(
        (r) =>
          (!liveStudent.hostel || r.hostel === liveStudent.hostel) &&
          r.roomNumber === String(studentRoomNumber)
      ) || null
    );
  }, [rooms, liveStudent.hostel, studentRoomNumber]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            My Room
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            {room
              ? `${room.hostel} • Floor ${room.floor} • Room ${room.roomNumber}${studentBed ? ` (Bed ${studentBed})` : ''}`
              : hasRoom
              ? `Room ${studentRoomNumber} • Allocation pending bed assignment`
              : 'Room Not Allocated — Contact the hostel warden for room & bed assignment.'}
          </p>
        </div>

        {room && (
          <button
            type="button"
            onClick={() => setIsReportIssueOpen(true)}
            className="btn-secondary flex items-center gap-1.5"
          >
            <Wrench className="w-4 h-4" />
            <span>Report Room Issue</span>
          </button>
        )}
      </div>

      {!room ? (
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          <EmptyState
            icon={Bed}
            title={hasRoom ? `Room ${studentRoomNumber}` : 'Room Not Allocated'}
            description={
              hasRoom
                ? 'Your room number is recorded, and detailed bed layout will appear once the hostel warden assigns your specific bed.'
                : 'Your room has not been allocated yet. Please contact the hostel warden for room & bed assignment.'
            }
          />
        </div>
      ) : (
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold font-heading text-[#443631]">
                  Room {room.roomNumber}
                </h2>
                <span className="text-xs font-bold text-[#8D5961] bg-[#FAF5F1] px-2.5 py-1 rounded-full border border-[#EADBD3]">
                  {room.roomType}
                </span>
                <StatusBadge status={room.status} size="sm" />
              </div>

              <p className="text-xs sm:text-sm text-[#756963] mt-1">
                {room.hostel} • Floor {room.floor} • {room.ac ? "Air Conditioned" : "Non-AC"} • Attached Bath & Balcony
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs text-[#756963]">
              <span className="block text-[10px] uppercase font-semibold text-[#8B7D76]">Occupancy</span>
              <span className="font-bold text-[#443631]">{room.occupied} / {room.capacity} beds occupied</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#443631] uppercase tracking-wider flex items-center gap-1.5">
                <Bed className="w-3.5 h-3.5 text-[#8D5961]" />
                Bed Layout & Roommates
              </span>
              <span className="text-xs text-[#8B7D76]">{room.capacity} Bed Plan</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {room.beds.map((b) => {
                const isMe = b.residentId === studentId || (b.bedId === String(studentBed) && b.residentName === liveStudent.name);
                const isOccupied = b.status === 'Occupied';

                return (
                  <div
                    key={b.bedId}
                    className={`p-5 rounded-[18px] border flex flex-col justify-between h-52 transition-all ${
                      isMe
                        ? 'bg-[#FAF5F1] border-[#8D5961] shadow-subtle ring-1 ring-[#8D5961]/20'
                        : isOccupied
                        ? 'bg-white border-[#EEE4DD] shadow-[0_4px_12px_rgba(88,67,59,0.04)]'
                        : 'bg-[#FAF5F1]/50 border-dashed border-[#EADBD3]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-[#443631] bg-white px-2 py-0.5 rounded-md border border-[#EADBD3]">
                          Bed {b.bedId}
                        </span>
                        {isMe ? (
                          <span className="text-[10px] font-bold text-[#8D5961] bg-[#F5EBE6] px-2 py-0.5 rounded-full">
                            You
                          </span>
                        ) : (
                          <StatusBadge status={b.status} size="xs" />
                        )}
                      </div>

                      {isOccupied ? (
                        <div className="flex items-start gap-3 mt-1">
                          <Avatar name={b.residentName || 'Resident'} size="md" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#443631] truncate">
                              {b.residentName}
                            </p>
                            <p className="text-[10px] text-[#8D5961] font-mono">{b.residentId}</p>
                            <p className="text-[10px] text-[#8B7D76] truncate mt-0.5">{b.course || 'Resident'}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="py-4 text-center">
                          <p className="text-xs font-semibold text-[#756963]">Bed Available</p>
                          <p className="text-[10px] text-[#8B7D76] mt-0.5">Ready for assignment</p>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#EEE4DD] text-[11px] text-[#8B7D76] flex items-center justify-between">
                      <span>{isOccupied ? 'Occupied' : 'Vacant'}</span>
                      {isMe && <span className="text-[#8D5961] font-semibold">Your Space</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Room Maintenance Modal */}
      <AddComplaintModal
        isOpen={isReportIssueOpen}
        onClose={() => setIsReportIssueOpen(false)}
      />
    </div>
  );
};
