import React, { useState, useMemo, useEffect } from 'react';
import { BellRing, Pin, Search, CheckCircle2 } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const StudentNotices = () => {
  const { user } = useAuth();
  const { notices, students } = useHostel();
  const [searchQuery, setSearchQuery] = useState('');

  const studentId = user?.studentId || user?.id || '';
  const liveStudent = students.find((s) => s.id === studentId) || user;
  const studentHostel = liveStudent?.hostel || '';

  // New: category filter (controlled select)
  const [categoryFilter, setCategoryFilter] = useState('All');

  // New: ids of notices the student has read.
  // Loaded once from localStorage (browser storage) using JSON.parse safely
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem('roomly_read_notices');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Save read ids to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('roomly_read_notices', JSON.stringify(readIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [readIds]);

  const markAsRead = (id) => {
    if (!readIds.includes(id)) {
      setReadIds([...readIds, id]);
    }
  };

  const categories = ['All', ...new Set(notices.map((n) => n.category))];

  const filteredNotices = useMemo(() => {
    const result = notices.filter((n) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q);
      const matchesAudience =
        n.audience === 'Everyone' ||
        n.audience === 'Students' ||
        n.audience === studentHostel ||
        n.audience === studentHostel.replace(' Hostel', '');
      const matchesCategory = categoryFilter === 'All' || n.category === categoryFilter;
      return matchesSearch && matchesAudience && matchesCategory;
    });

    // Pinned first, then newest first
    return [...result].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(b.publishDate) - new Date(a.publishDate);
    });
  }, [notices, searchQuery, categoryFilter, studentHostel]);

  const unreadCount = filteredNotices.filter((n) => !readIds.includes(n.id)).length;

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
        <p className="text-[11px] text-[#8D5961] font-semibold mt-1">
          {unreadCount === 0 ? 'All caught up!' : `${unreadCount} unread notice(s)`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
          <input
            type="text"
            placeholder="Search circulars..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
          ))}
        </select>
      </div>

      {/* Conditional rendering: empty message OR list */}
      {filteredNotices.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No notices found"
          description="Try a different search word or category."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((notice) => {
            const isRead = readIds.includes(notice.id);

            return (
              <div
                key={notice.id}
                className={`bg-white border rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] flex flex-col justify-between space-y-4 hover:border-[#EADBD3] transition-all ${
                  isRead ? 'border-[#EEE4DD] opacity-75' : 'border-[#D9B9BD]'
                }`}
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
                      {!isRead && (
                        <span className="text-[10px] font-bold text-[#8D5961]">● New</span>
                      )}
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

                  {isRead ? (
                    <span className="flex items-center gap-1 text-[#58775D] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Read
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markAsRead(notice.id)}
                      className="font-semibold text-[#8D5961] hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
