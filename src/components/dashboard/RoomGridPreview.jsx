import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bed, ArrowRight } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../common/StatusBadge';

export const RoomGridPreview = () => {
  const navigate = useNavigate();
  const { rooms } = useHostel();

  // Highlight first 8 rooms
  const previewRooms = rooms.slice(0, 8);

  return (
    <div className="bg-card dark:bg-darkCard border border-ink-900/[0.06] dark:border-darkBorder rounded-3xl p-6 shadow-subtle space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-ink-900 dark:text-cream-50 font-heading">
            Live Room Availability Snapshot
          </h3>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Click any room to open its interactive bed allocation map
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/rooms')}
          className="text-xs font-semibold text-sage-700 dark:text-sage-300 hover:text-sage-800 flex items-center gap-1 group"
        >
          <span>View All 24 Rooms</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-1">
        {previewRooms.map((room) => {
          const isFull = room.available === 0;
          const isAvailable = room.occupied === 0;

          return (
            <div
              key={room.id}
              onClick={() => navigate(`/rooms/${room.roomNumber}`)}
              className="p-4 rounded-2xl bg-cream-50/60 dark:bg-darkBg/50 border border-ink-900/[0.04] dark:border-darkBorder hover:bg-cream-100 dark:hover:bg-darkBorder/40 transition-all cursor-pointer space-y-2 group hover-lift"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink-900 dark:text-cream-50 font-heading group-hover:text-sage-700 transition-colors">
                  {room.roomNumber}
                </span>
                <span className="text-[11px] text-ink-400 font-medium">{room.block}</span>
              </div>

              {/* Bed dots representation */}
              <div className="flex items-center gap-1.5 py-1">
                {room.beds.map((b) => (
                  <span
                    key={b.bedId}
                    title={`Bed ${b.bedId}: ${b.status}`}
                    className={`w-2.5 h-2.5 rounded-full ${
                      b.status === 'Occupied'
                        ? 'bg-sage-600'
                        : 'bg-cream-300 dark:bg-darkBorder border border-ink-900/10'
                    }`}
                  />
                ))}
                <span className="text-[11px] text-ink-500 dark:text-ink-400 ml-1.5 font-medium">
                  {room.occupied}/{room.capacity}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-ink-500 dark:text-ink-400 font-medium">
                  {isFull ? 'Full' : isAvailable ? 'All beds free' : `${room.available} bed free`}
                </span>
                <span className="text-sage-700 dark:text-sage-400 group-hover:underline text-[10px] font-bold">
                  Open →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
