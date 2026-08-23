import React, { useState, useMemo } from 'react';
import { BellRing, Pin, Search } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export const StudentNotices = () => {
  const { notices } = useHostel();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q);
      const matchesAudience = n.audience === 'Everyone' || n.audience === 'Students' || n.audience === 'Rose Hostel' || n.audience === 'Rose';
      return matchesSearch && matchesAudience;
    });
  }, [notices, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          Hostel Notices
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          Official circulars, inspection schedules and dining advisories.
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
        <input
          type="text"
          placeholder="Search circulars..."
          className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col justify-between space-y-4 hover:border-[#EADBD3] transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  {notice.isPinned && (
                    <span className="p-1 rounded-lg bg-[#FAF5F1] text-[#8D5961]">
                      <Pin className="w-3.5 h-3.5 fill-current" />
                    </span>
                  )}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF5F1] text-[#756963] border border-[#EEE4DD]">
                    {notice.category}
                  </span>
                </div>
                <StatusBadge status={notice.priority} size="xs" />
              </div>

              <h3 className="text-base font-bold font-heading text-[#443631] mt-2 mb-1">
                {notice.title}
              </h3>

              <p className="text-xs text-[#756963] leading-relaxed">
                {notice.description}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-[11px] text-[#8B7D76]">
              <span>Published {formatDate(notice.publishDate)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
