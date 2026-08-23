import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bed } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export const RoomCard = ({ room }) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const basePrefix = role === 'warden' ? '/warden' : '/admin';

  return (
    <div
      onClick={() => navigate(`${basePrefix}/rooms/${room.id}`)}
      className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] hover-lift cursor-pointer flex flex-col justify-between space-y-4 transition-all"
    >
      <div>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold font-heading text-[#443631]">
                {room.roomNumber}
              </h3>
              <span className="text-[11px] font-semibold text-[#8D5961] bg-[#FAF5F1] px-2 py-0.5 rounded-md border border-[#EADBD3]">
                {room.roomType}
              </span>
            </div>
            <p className="text-xs text-[#8B7D76] mt-0.5">
              {room.hostel} • Floor {room.floor}
            </p>
          </div>
          <StatusBadge status={room.status} size="xs" />
        </div>

        {/* Subtle Bed Occupancy Visual */}
        <div className="my-4 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#443631]">
              {room.occupied} / {room.capacity} occupied
            </span>
            <span className="text-[11px] text-[#8B7D76]">
              {room.available === 0 ? 'Full' : `${room.available} bed available`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {room.beds.map((b) => {
              const occupied = b.status === 'Occupied';
              const isMaintenance = b.status === 'Maintenance';
              return (
                <div
                  key={b.bedId}
                  title={`${b.label || `Bed ${b.bedId}`}: ${occupied ? b.residentName : isMaintenance ? 'Maintenance' : 'Available'}`}
                  className={`flex-1 h-2.5 rounded-full transition-all ${
                    occupied
                      ? 'bg-[#8D5961]'
                      : isMaintenance
                      ? 'bg-[#A47745]'
                      : 'bg-[#EADBD3]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs">
        <span className="text-[11px] text-[#8B7D76]">
          {room.available === 0 ? 'Fully booked' : `${room.available} bed available`}
        </span>
        <span className="font-semibold text-[#8D5961] flex items-center gap-1 hover:underline">
          View Room <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
};
