import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useMessFeedback } from '../../hooks/useMessFeedback';
import { MessDiningSection } from '../../components/mess/MessDiningSection';
import { MessFeedbackModal } from '../../components/mess/MessFeedbackModal';

export const StudentMess = () => {
  const { mess } = useHostel();
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date().getDay()
  ];
  const [selectedDay, setSelectedDay] = useState(todayName);

  const {
    feedback,
    stats,
    isLoading,
    error,
    reload,
    createFeedback,
  } = useMessFeedback();

  const hour = new Date().getHours();
  let currentMeal = 'Kitchen closed';
  if (hour >= 7 && hour < 10) currentMeal = 'Breakfast';
  else if (hour >= 12 && hour < 15) currentMeal = 'Lunch';
  else if (hour >= 17 && hour < 19) currentMeal = 'Evening Snacks';
  else if (hour >= 19 && hour < 22) currentMeal = 'Dinner';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Dining Hall & Meal Menu
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            What's being served today in the central hostel dining hall.
          </p>
          <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF5F1] border border-[#EEE4DD] text-[#8D5961]">
            Now serving: {currentMeal}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsFeedbackOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Review Food</span>
        </button>
      </div>

      <MessDiningSection
        mess={mess}
        isWarden={false}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        feedback={feedback}
        stats={stats}
        isLoadingFeedback={isLoading}
        feedbackError={error}
        onRetryFeedback={reload}
        maxReviews={3}
      />

      <MessFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSubmitFeedback={createFeedback}
      />
    </div>
  );
};
