import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';

export const BlockOccupancyList = () => {
  const navigate = useNavigate();
  const { metrics, hostels } = useHostel();

  const hostelStats = metrics.hostelStats || {
    "Rose Hostel": { total: 245, occupied: 238, rooms: 70 },
    "Maple Hostel": { total: 245, occupied: 236, rooms: 70 },
    "Nightingale Hostel": { total: 245, occupied: 237, rooms: 70 },
    "Bloom Hostel": { total: 245, occupied: 235, rooms: 70 }
  };

  const hostelList = hostels || [
    { id: "ROSE", name: "Rose Hostel", type: "Boys Residence" },
    { id: "MAPLE", name: "Maple Hostel", type: "Girls Residence" },
    { id: "NIGHTINGALE", name: "Nightingale Hostel", type: "Boys Residence" },
    { id: "BLOOM", name: "Bloom Hostel", type: "Executive & Senior Residence" },
  ];

  return (
    <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-[#443631]">
            Hostel Residences Overview
          </h3>
          <p className="text-xs text-[#8B7D76] mt-0.5">
            Physical bed occupancy distribution across 4 named buildings
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/rooms')}
          className="text-xs font-semibold text-[#8D5961] hover:text-[#7C4D55] flex items-center gap-1 group"
        >
          <span>Visual Room Map</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
        {hostelList.map((h) => {
          const stat = hostelStats[h.name] || { total: 245, occupied: 235 };
          const percentage = stat.total > 0 ? Math.round((stat.occupied / stat.total) * 100) : 95;
          const filled = Math.round((percentage / 100) * 5);

          return (
            <div
              key={h.name}
              onClick={() => navigate(`/admin/rooms?hostel=${encodeURIComponent(h.name)}`)}
              className="p-4 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] hover:bg-[#F5EBE6] transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#443631] font-heading group-hover:text-[#8D5961] transition-colors">
                  {h.name}
                </span>
                <span className="text-xs font-bold text-[#8D5961]">
                  {percentage}% occupied
                </span>
              </div>

              {/* Physical bed dot indicator */}
              <div className="flex items-center gap-1.5 py-1">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={`w-3.5 h-3.5 rounded-full transition-colors ${
                      i < filled
                        ? 'bg-[#8D5961] shadow-xs'
                        : 'bg-[#EADBD3]'
                    }`}
                  />
                ))}
                <span className="text-[11px] text-[#8B7D76] ml-2">
                  {stat.occupied}/{stat.total} beds filled
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
