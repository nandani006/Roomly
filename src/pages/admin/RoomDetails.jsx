import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bed,
  UserPlus,
  LogOut,
  Eye,
  Building2,
  Layers,
  Sparkles
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Avatar } from '../../components/common/Avatar';
import { BedAllocationModal } from '../../components/rooms/BedAllocationModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { rooms, vacateBed, students } = useHostel();

  const basePrefix = role === 'warden' ? '/warden' : '/admin';

  const [selectedBedForAllocation, setSelectedBedForAllocation] = useState(null);
  const [bedToVacate, setBedToVacate] = useState(null);

  // Target room matching id (e.g. "rose-203" or "203")
  const room =
    rooms.find(
      (r) =>
        r.id.toLowerCase() === (id || '').toLowerCase() ||
        r.roomNumber === id ||
        r.id === `rose-${id}`
    ) || rooms.find((r) => r.hostel === "Rose Hostel" && r.roomNumber === "203") || rooms[0];

  if (!room) {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-lg font-bold font-heading text-[#443631]">Room not found.</h2>
        <button
          onClick={() => navigate(`${basePrefix}/rooms`)}
          className="btn-primary"
        >
          Back to Rooms & Beds
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate(`${basePrefix}/rooms?hostel=${encodeURIComponent(room.hostel)}&floor=${room.floor}`)}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#8B7D76] hover:text-[#443631] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to {room.hostel}
      </button>

      {/* Room Overview Banner */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold font-heading text-[#443631]">
                Room {room.roomNumber}
              </h1>
              <span className="text-xs font-bold text-[#8D5961] bg-[#F5EBE6] px-2.5 py-1 rounded-full border border-[#EADBD3]">
                {room.roomType}
              </span>
              <StatusBadge status={room.status} size="md" />
            </div>

            <p className="text-xs sm:text-sm text-[#756963] mt-1.5 flex items-center gap-2 flex-wrap font-sans">
              <span className="font-semibold text-[#443631]">{room.hostel}</span>
              <span>•</span>
              <span>Floor {room.floor}</span>
              <span>•</span>
              <span>{room.capacity} Bed Capacity</span>
              <span>•</span>
              <span>{room.ac ? "Air Conditioned" : "Non-AC"}</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs text-[#756963] text-left sm:text-right">
            <span className="block text-[10px] uppercase font-semibold text-[#8B7D76]">Occupancy</span>
            <span className="text-sm font-bold font-heading text-[#443631]">
              {room.occupied} / {room.capacity} beds occupied
            </span>
          </div>
        </div>
      </div>

      {/* Individual Beds Arrangement */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-heading text-[#443631]">
            Individual Bed Allocation ({room.beds.length} Beds)
          </h2>
          <span className="text-xs text-[#8B7D76]">
            {room.available} available for assignment
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {room.beds.map((b) => {
            const isOccupied = b.status === 'Occupied';
            const resident = isOccupied && b.residentId
              ? students.find((s) => s.id === b.residentId)
              : null;

            return (
              <div
                key={b.bedId}
                className={`rounded-[18px] p-5 border transition-all flex flex-col justify-between h-56 ${
                  isOccupied
                    ? 'bg-white border-[#EEE4DD] shadow-[0_8px_20px_rgba(88,67,59,0.06)]'
                    : 'bg-[#FAF5F1] border-dashed border-[#EADBD3] hover:border-[#8D5961] cursor-pointer'
                }`}
                onClick={() => {
                  if (!isOccupied) {
                    setSelectedBedForAllocation(b);
                  }
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#443631] bg-[#FAF5F1] px-2 py-0.5 rounded-md border border-[#EADBD3]">
                      Bed {b.bedId}
                    </span>
                    <StatusBadge status={b.status} size="xs" />
                  </div>

                  {isOccupied ? (
                    <div className="flex items-start gap-3 mt-1">
                      <Avatar
                        src={resident?.avatar}
                        name={b.residentName || 'Resident'}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#443631] truncate">
                          {b.residentName}
                        </p>
                        <p className="text-[10px] text-[#8D5961] font-mono">
                          {b.residentId}
                        </p>
                        <p className="text-[10px] text-[#8B7D76] truncate mt-0.5">
                          {b.course || resident?.course || 'Resident'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center space-y-1.5">
                      <div className="w-8 h-8 rounded-full bg-[#F5EBE6] text-[#8D5961] flex items-center justify-center mx-auto">
                        <UserPlus className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-semibold text-[#443631]">
                        Bed Available
                      </p>
                      <p className="text-[10px] text-[#8B7D76]">Click to assign resident</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs">
                  {isOccupied ? (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (b.residentId) navigate(`${basePrefix}/students/${b.residentId}`);
                        }}
                        className="font-medium text-[#8D5961] hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Profile
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBedToVacate(b);
                        }}
                        className="font-medium text-[#9A5D64] hover:underline flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Vacate
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedBedForAllocation(b)}
                      className="w-full py-1 text-xs font-medium text-[#8D5961] hover:underline text-center"
                    >
                      + Assign Bed {b.bedId}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bed Allocation Modal */}
      <BedAllocationModal
        isOpen={!!selectedBedForAllocation}
        onClose={() => setSelectedBedForAllocation(null)}
        room={room}
        bed={selectedBedForAllocation}
      />

      {/* Vacate Bed Confirmation */}
      <ConfirmDialog
        isOpen={!!bedToVacate}
        onClose={() => setBedToVacate(null)}
        onConfirm={() => vacateBed(room.id, bedToVacate?.bedId)}
        title={`Vacate Bed ${bedToVacate?.bedId}`}
        message={`Are you sure you want to vacate Bed ${bedToVacate?.bedId} in Room ${room.roomNumber} (${room.hostel}) assigned to ${bedToVacate?.residentName}?`}
        confirmText="Confirm Vacate"
        isDangerous={true}
      />
    </div>
  );
};
