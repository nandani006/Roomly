import React, { useState } from 'react';
import { Edit2, MessageSquare } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { useMessFeedback } from '../../hooks/useMessFeedback';
import { MessDiningSection } from '../../components/mess/MessDiningSection';
import { EditMenuModal } from '../../components/mess/EditMenuModal';
import { MessFeedbackModal } from '../../components/mess/MessFeedbackModal';

export const Mess = () => {
  const { mess } = useHostel();
  const { role } = useAuth();
  const isStudent = role === 'student';

  const [isEditMenuOpen, setIsEditMenuOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date().getDay()
  ];
  const [selectedDay, setSelectedDay] = useState(todayName);
  const [ratingFilter, setRatingFilter] = useState('All');

  const {
    feedback,
    stats,
    isLoading,
    error,
    reload,
    createFeedback,
    removeFeedback,
  } = useMessFeedback({ ratingFilter });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Mess & Dining
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Central dining hall 4-meal schedule and weekly meal plans.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsFeedbackOpen(true)}
            className="btn-secondary flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Dining Feedback</span>
          </button>

          {!isStudent && (
            <button
              type="button"
              onClick={() => setIsEditMenuOpen(true)}
              className="btn-primary flex items-center gap-1.5 shadow-subtle"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Menu</span>
            </button>
          )}
        </div>
      </div>

      <MessDiningSection
        mess={mess}
        isWarden={!isStudent}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        onEditDayMenu={!isStudent ? () => setIsEditMenuOpen(true) : undefined}
        feedback={feedback}
        stats={stats}
        isLoadingFeedback={isLoading}
        feedbackError={error}
        onRetryFeedback={reload}
        ratingFilter={ratingFilter}
        onRatingFilterChange={setRatingFilter}
        onDeleteFeedback={!isStudent ? removeFeedback : undefined}
      />

      <EditMenuModal
        isOpen={isEditMenuOpen}
        onClose={() => setIsEditMenuOpen(false)}
      />

      <MessFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSubmitFeedback={createFeedback}
      />
    </div>
  );
};
