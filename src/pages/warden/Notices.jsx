import React, { useState, useMemo } from 'react';
import {
  BellRing,
  Plus,
  Pin,
  Edit2,
  Trash2,
  Search
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { NoticeModal } from '../../components/notices/NoticeModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const Notices = () => {
  const { notices, deleteNotice } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [noticeToEdit, setNoticeToEdit] = useState(null);
  const [noticeToDelete, setNoticeToDelete] = useState(null);

  // New: filter + sort state (controlled inputs)
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  // New: which notice is expanded ("Read more")
  const [expandedId, setExpandedId] = useState(null);

  // Unique list of categories made from the notices array
  const categories = ['All', ...new Set(notices.map((n) => n.category))];

  // Search -> Filter -> Sort (pinned notices always on top)
  const filteredNotices = useMemo(() => {
    const q = searchQuery.toLowerCase();

    const result = notices.filter((n) => {
      const matchesSearch = !searchQuery || n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || n.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });

    // [...result] makes a copy so we don't change the original array
    return [...result].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      const dateA = new Date(a.publishDate);
      const dateB = new Date(b.publishDate);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [notices, searchQuery, categoryFilter, sortOrder]);

  // Small summary numbers
  const pinnedCount = notices.filter((n) => n.isPinned).length;
  const urgentCount = notices.filter((n) => n.priority === 'Urgent').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Notices
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Hostel circulars, inspection schedules and dining advisories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Notice</span>
        </button>
      </div>

      {/* Summary */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        <span className="px-2.5 py-1 rounded-full bg-white border border-[#EEE4DD] text-[#756963]">
          Total: <b className="text-[#443631]">{notices.length}</b>
        </span>
        <span className="px-2.5 py-1 rounded-full bg-white border border-[#EEE4DD] text-[#756963]">
          Pinned: <b className="text-[#443631]">{pinnedCount}</b>
        </span>
        <span className="px-2.5 py-1 rounded-full bg-white border border-[#EEE4DD] text-[#756963]">
          Urgent: <b className="text-[#443631]">{urgentCount}</b>
        </span>
      </div>

      {/* Search + Filter + Sort */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
          <input
            type="text"
            placeholder="Search notices..."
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

        <select
          className="px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Notice Cards Grid */}
      {filteredNotices.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No notices published"
          description="There are currently no active notices."
          actionText="Publish a Notice"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] hover:border-[#EADBD3] transition-all flex flex-col justify-between space-y-4"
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

                {/* Show short text, full text only when expanded */}
                <p className="text-xs text-[#756963] leading-relaxed">
                  {expandedId === notice.id || notice.description.length <= 120
                    ? notice.description
                    : notice.description.slice(0, 120) + '...'}
                </p>
                {notice.description.length > 120 && (
                  <button
                    type="button"
                    onClick={() => setExpandedId(expandedId === notice.id ? null : notice.id)}
                    className="text-[11px] font-semibold text-[#8D5961] hover:underline mt-1"
                  >
                    {expandedId === notice.id ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-[#EEE4DD] flex items-center justify-between text-xs text-[#8B7D76]">
                <span className="text-[11px]">
                  {formatDate(notice.publishDate)} • {notice.audience}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setNoticeToEdit(notice)}
                    className="p-1.5 rounded-lg text-[#8B7D76] hover:text-[#8D5961] hover:bg-[#F5EBE6] transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setNoticeToDelete(notice)}
                    className="p-1.5 rounded-lg text-[#8B7D76] hover:text-[#9A5D64] hover:bg-[#F1DDDD] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <NoticeModal
        isOpen={isCreateOpen || !!noticeToEdit}
        onClose={() => {
          setIsCreateOpen(false);
          setNoticeToEdit(null);
        }}
        noticeToEdit={noticeToEdit}
      />

      <ConfirmDialog
        isOpen={!!noticeToDelete}
        onClose={() => setNoticeToDelete(null)}
        onConfirm={() => deleteNotice(noticeToDelete?.id)}
        title="Delete Notice"
        message={`Are you sure you want to remove notice "${noticeToDelete?.title}"?`}
        confirmText="Delete Notice"
        isDangerous={true}
      />
    </div>
  );
};
