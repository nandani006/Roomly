import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { getRoleConfig } from '../../routes/roleConfig';

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { role } = useAuth();
  const { students, rooms } = useHostel();

  const config = getRoleConfig(role);
  const navItems = config.navigation || [];
  const basePrefix = role === 'student' ? '/student' : role === 'warden' ? '/warden' : '/admin';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) {
    return (
      <button
        id="search-palette-trigger"
        className="hidden"
        onClick={() => setIsOpen(true)}
      />
    );
  }

  const filteredNav = navItems.filter((i) =>
    i.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredStudents =
    role !== 'student' && query
      ? students
          .filter(
            (s) =>
              s.name.toLowerCase().includes(query.toLowerCase()) ||
              s.id.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 3)
      : [];

  const filteredRooms =
    role !== 'student' && query
      ? rooms
          .filter((r) => r.roomNumber.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 3)
      : [];

  const handleSelect = (path) => {
    navigate(path);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      <div
        className="fixed inset-0 backdrop-blur-warm"
        onClick={() => setIsOpen(false)}
      />

      <div className="relative z-10 w-full max-w-xl bg-white border border-[#EEE4DD] rounded-[19px] shadow-[0_30px_80px_rgba(68,54,49,0.22)] overflow-hidden animate-scale-in">
        {/* Search input */}
        <div className="flex items-center px-4 border-b border-[#EEE4DD]">
          <Search className="w-4 h-4 text-[#8B7D76]" />
          <input
            type="text"
            placeholder="Search pages, residents, rooms, circulars..."
            className="w-full px-3 py-3.5 text-xs text-[#443631] placeholder-[#A0928C] bg-transparent focus:outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-3 text-xs">
          {/* Nav items */}
          {filteredNav.length > 0 && (
            <div>
              <span className="block px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A0928C]">
                Navigation ({config.roleTitle})
              </span>
              <div className="space-y-0.5 mt-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleSelect(item.to)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-[#51433E] hover:bg-[#FAF5F1] hover:text-[#8D5961] transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#8B7D76] group-hover:text-[#8D5961]" />
                        <span>{item.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Students (Admin & Warden only) */}
          {filteredStudents.length > 0 && (
            <div>
              <span className="block px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A0928C]">
                Residents
              </span>
              <div className="space-y-0.5 mt-1">
                {filteredStudents.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelect(`${basePrefix}/students/${s.id}`)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-[#51433E] hover:bg-[#FAF5F1] transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-[#443631]">{s.name}</p>
                      <p className="text-[10px] text-[#8B7D76] font-mono">{s.id} • Room {s.room}</p>
                    </div>
                    <span className="text-[10px] text-[#8D5961] font-medium">View Profile →</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Rooms (Admin & Warden only) */}
          {filteredRooms.length > 0 && (
            <div>
              <span className="block px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A0928C]">
                Rooms
              </span>
              <div className="space-y-0.5 mt-1">
                {filteredRooms.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelect(`${basePrefix}/rooms/${r.id}`)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-[#51433E] hover:bg-[#FAF5F1] transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-[#443631]">{r.hostel} · Room {r.roomNumber}</p>
                      <p className="text-[10px] text-[#8B7D76]">Floor {r.floor} • {r.occupied}/{r.capacity} occupied</p>
                    </div>
                    <span className="text-[10px] text-[#8D5961] font-medium">Open Bed Map →</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
