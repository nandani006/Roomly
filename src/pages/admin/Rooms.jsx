import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bed, Search, Building2, Layers, Users } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { RoomCard } from '../../components/rooms/RoomCard';
import { EmptyState } from '../../components/common/EmptyState';

export const Rooms = () => {
  const [searchParams] = useSearchParams();
  const initialHostel = searchParams.get('hostel') || 'Rose Hostel';
  const initialFloor = searchParams.get('floor') ? Number(searchParams.get('floor')) : 1;

  const { rooms, hostels, students } = useHostel();

  const [activeHostel, setActiveHostel] = useState(initialHostel);
  const [activeFloor, setActiveFloor] = useState(initialFloor); // default to Floor 1
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const hostelList = hostels || [
    { id: "ROSE", name: "Rose Hostel", type: "Boys Residence" },
    { id: "MAPLE", name: "Maple Hostel", type: "Girls Residence" },
    { id: "NIGHTINGALE", name: "Nightingale Hostel", type: "Boys Residence" },
    { id: "BLOOM", name: "Bloom Hostel", type: "Executive & Senior Residence" },
  ];

  // Stats for the active hostel
  const activeHostelRooms = useMemo(() => {
    return rooms.filter((r) => r.hostel === activeHostel);
  }, [rooms, activeHostel]);

  const activeHostelStudents = useMemo(() => {
    return students.filter((s) => s.hostel === activeHostel || s.block === activeHostel);
  }, [students, activeHostel]);

  const totalBedsInHostel = useMemo(() => {
    return activeHostelRooms.reduce((sum, r) => sum + r.capacity, 0);
  }, [activeHostelRooms]);

  const occupiedBedsInHostel = useMemo(() => {
    return activeHostelRooms.reduce((sum, r) => sum + r.occupied, 0);
  }, [activeHostelRooms]);

  const availableBedsInHostel = totalBedsInHostel - occupiedBedsInHostel;
  const hostelOccupancyRate = totalBedsInHostel > 0 ? Math.round((occupiedBedsInHostel / totalBedsInHostel) * 100) : 0;

  // Residents on active floor
  const activeFloorResidentsCount = useMemo(() => {
    if (activeFloor === 'All') return activeHostelStudents.length;
    return activeHostelStudents.filter((s) => s.floor === Number(activeFloor)).length;
  }, [activeHostelStudents, activeFloor]);

  // Filter rooms
  const filteredRooms = useMemo(() => {
    return activeHostelRooms.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        r.roomNumber.toLowerCase().includes(q) ||
        r.roomType.toLowerCase().includes(q);

      const matchesFloor = activeFloor === 'All' || r.floor === Number(activeFloor);
      const matchesType = typeFilter === 'All' || r.roomType === typeFilter;
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;

      return matchesSearch && matchesFloor && matchesType && matchesStatus;
    });
  }, [activeHostelRooms, activeFloor, typeFilter, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Rooms & Beds
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Manage residential buildings, 7 floor plans (10 rooms per floor), and bed allocations.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-xs text-[#756963]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8D5961]"></span>
            <span>Occupied</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EADBD3]"></span>
            <span>Available</span>
          </div>
        </div>
      </div>

      {/* 2. Hostel Selection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#EEE4DD]">
        {hostelList.map((h) => {
          const isActive = activeHostel === h.name;
          return (
            <button
              key={h.id}
              onClick={() => {
                setActiveHostel(h.name);
                setActiveFloor(1); // default back to Floor 1 on hostel switch
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-[11px] transition-all whitespace-nowrap flex items-center gap-2 ${
                isActive
                  ? 'bg-[#8D5961] text-white shadow-xs'
                  : 'text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{h.name}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Hostel Overview Summary Banner (Calculated Dynamically) */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-heading text-[#443631]">
              {activeHostel}
            </h2>
            <p className="text-xs text-[#8B7D76] mt-0.5">
              7 Floors • 70 Rooms total (10 rooms per floor)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Floors</span>
              <span className="text-sm font-bold font-heading text-[#443631]">7</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Rooms</span>
              <span className="text-sm font-bold font-heading text-[#443631]">{activeHostelRooms.length}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[85px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Residents</span>
              <span className="text-sm font-bold font-heading text-[#443631]">{activeHostelStudents.length}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Total Beds</span>
              <span className="text-sm font-bold font-heading text-[#443631]">{totalBedsInHostel}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Occupied</span>
              <span className="text-sm font-bold font-heading text-[#8D5961]">{occupiedBedsInHostel}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Available</span>
              <span className="text-sm font-bold font-heading text-[#58775D]">{availableBedsInHostel}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-center min-w-[80px]">
              <span className="text-[10px] uppercase font-semibold text-[#8B7D76] block">Occupancy</span>
              <span className="text-sm font-bold font-heading text-[#58775D]">{hostelOccupancyRate}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Floor Navigation Bar (Floor 1 through Floor 7) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#443631] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#8D5961]" />
            Select Floor
          </span>
          <span className="text-xs text-[#8B7D76]">
            {activeFloor === 'All'
              ? `Showing all 70 rooms across 7 floors`
              : `${activeHostel} • Floor ${activeFloor} (10 Rooms • ${activeFloorResidentsCount} Residents)`}
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((fl) => (
            <button
              key={fl}
              type="button"
              onClick={() => setActiveFloor(fl)}
              className={`py-2 px-3 text-xs font-semibold rounded-[11px] border transition-all text-center ${
                activeFloor === fl
                  ? 'bg-[#8D5961] text-white border-[#8D5961] shadow-xs'
                  : 'bg-[#FAF5F1] text-[#756963] border-[#EEE4DD] hover:bg-[#F5EBE6] hover:text-[#443631]'
              }`}
            >
              Floor {fl}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setActiveFloor('All')}
            className={`py-2 px-3 text-xs font-semibold rounded-[11px] border transition-all text-center ${
              activeFloor === 'All'
                ? 'bg-[#8D5961] text-white border-[#8D5961] shadow-xs'
                : 'bg-[#FAF5F1] text-[#756963] border-[#EEE4DD] hover:bg-[#F5EBE6] hover:text-[#443631]'
            }`}
          >
            All Floors
          </button>
        </div>
      </div>

      {/* 5. Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
          <input
            type="text"
            placeholder={`Search room (e.g. 101, 203)...`}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Room Type */}
        <div>
          <select
            className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Room Types</option>
            <option value="4 Seater">4 Seater</option>
            <option value="3 Seater">3 Seater</option>
            <option value="2 Seater">2 Seater</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <select
            className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Partially Occupied">Partially Occupied</option>
            <option value="Full">Full</option>
          </select>
        </div>
      </div>

      {/* 6. Visual Room Cards Grid (Exactly 10 Rooms per Floor) */}
      {filteredRooms.length === 0 ? (
        <EmptyState
          icon={Bed}
          title="No rooms match your filter"
          description="Try selecting another floor, room type or clearing your search query."
          actionText="Reset Filters"
          onAction={() => {
            setActiveFloor(1);
            setTypeFilter('All');
            setStatusFilter('All');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  );
};
