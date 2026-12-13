import React, { useState, useMemo } from 'react';
import {
  Coffee,
  Sun,
  Cookie,
  Moon,
  RefreshCw,
  AlertCircle,
  Trash2,
} from 'lucide-react';

const MEAL_SESSIONS = [
  { key: 'breakfast', label: 'Breakfast', icon: Coffee },
  { key: 'lunch', label: 'Lunch', icon: Sun },
  { key: 'snacks', label: 'Evening Snacks', icon: Cookie },
  { key: 'dinner', label: 'Dinner', icon: Moon },
];

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const MessDiningSection = ({
  mess,
  isWarden = false,
  selectedDay,
  onSelectDay,
  onEditDayMenu,
  feedback = [],
  stats = { averageRating: 0, totalReviews: 0 },
  isLoadingFeedback = false,
  feedbackError = '',
  onRetryFeedback,
  ratingFilter = 'All',
  onRatingFilterChange,
  onDeleteFeedback,
  maxReviews = null,
}) => {
  const [dishSearch, setDishSearch] = useState('');

  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date().getDay()
  ];

  const matchingDays = useMemo(() => {
    if (!dishSearch.trim()) return [];
    const query = dishSearch.trim().toLowerCase();
    return DAYS_OF_WEEK.filter((day) => {
      const menu = mess?.weeklyMenu?.[day];
      if (!menu) return false;
      const fullText = `${menu.breakfast} ${menu.lunch} ${menu.snacks} ${menu.dinner}`.toLowerCase();
      return fullText.includes(query);
    });
  }, [mess?.weeklyMenu, dishSearch]);

  const displayedFeedback = maxReviews ? feedback.slice(0, maxReviews) : feedback;

  return (
    <div className="space-y-6">
      {/* Today's 4 Meals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MEAL_SESSIONS.map(({ key, label, icon: Icon }) => {
          const mealData = mess?.today?.[key] || { timing: '', highlight: '', items: [] };
          return (
            <div
              key={key}
              className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-bold font-heading text-[#443631]">{label}</h2>
                  </div>
                  <span className="text-[10px] text-[#8B7D76]">{mealData.timing}</span>
                </div>

                <div className="mt-3 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                  <span className="text-xs font-semibold text-[#8D5961] block mb-1">
                    ★ {mealData.highlight}
                  </span>
                  <p className="text-xs text-[#756963] leading-relaxed">
                    {(mealData.items || []).join(' • ')}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Schedule with 4 Meals */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold font-heading text-[#443631]">
              {isWarden ? 'Weekly Menu Schedule (4 Meals Daily)' : 'Weekly Meal Rotation (4 Meals Daily)'}
            </h3>
            <p className="text-xs text-[#8B7D76]">
              {isWarden ? 'Rotational balanced nutrition menu' : 'Tap a day to view its complete 4-meal menu'}
            </p>
          </div>

          {isWarden && onEditDayMenu && (
            <button
              type="button"
              onClick={onEditDayMenu}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Edit {selectedDay} Menu →
            </button>
          )}
        </div>

        {/* Dish search */}
        <div className="space-y-2">
          <input
            type="text"
            placeholder={isWarden ? 'Search a dish (e.g. Paneer, Dosa)...' : 'Search your favourite dish (e.g. Biryani)...'}
            className="w-full px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={dishSearch}
            onChange={(e) => setDishSearch(e.target.value)}
          />
          {dishSearch.trim() && (
            <p className="text-[11px] text-[#756963]">
              {matchingDays.length > 0
                ? `"${dishSearch}" is served on: ${matchingDays.join(', ')}`
                : `"${dishSearch}" is not in this week's menu.`}
            </p>
          )}
        </div>

        {/* Days selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#EEE4DD]">
          {DAYS_OF_WEEK.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-[11px] transition-all whitespace-nowrap ${
                selectedDay === day
                  ? 'bg-[#8D5961] text-white shadow-xs'
                  : 'bg-[#FAF5F1] text-[#756963] hover:text-[#443631] hover:bg-[#F5EBE6]'
              }`}
            >
              {day}
              {day === todayName && ' (Today)'}
            </button>
          ))}
        </div>

        {/* 4 meal boxes */}
        {mess?.weeklyMenu?.[selectedDay] && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 text-xs">
            {MEAL_SESSIONS.map(({ key, label }) => (
              <div key={key} className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
                <span className="text-[10px] font-bold uppercase text-[#8D5961] block mb-1">{label}</span>
                <p className="text-xs text-[#443631] leading-relaxed">
                  {mess.weeklyMenu[selectedDay][key]}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live REST API Dining Reviews Section */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold font-heading text-[#443631]">
              {isWarden ? 'Student Reviews' : 'Recent Reviews'}
            </h3>
            <p className="text-xs text-[#8B7D76]">
              Average rating: <b className="text-[#8D5961]">★ {stats.averageRating || 0}</b> from{' '}
              {stats.totalReviews ?? feedback.length} review(s)
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onRatingFilterChange && (
              <select
                aria-label="Filter reviews by rating"
                className="px-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                value={ratingFilter}
                onChange={(e) => onRatingFilterChange(e.target.value)}
              >
                <option value="All">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            )}

            {onRetryFeedback && (
              <button
                type="button"
                onClick={onRetryFeedback}
                disabled={isLoadingFeedback}
                aria-label="Refresh dining reviews"
                className="p-2 rounded-[11px] border border-[#EADFD8] bg-[#FAF5F1] text-[#8D5961] hover:bg-[#F5EBE6] transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFeedback ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {isLoadingFeedback ? (
          <div className="space-y-2.5" role="status" aria-live="polite">
            <p className="text-xs text-[#8B7D76]">Loading dining reviews...</p>
            {[1, 2].map((item) => (
              <div key={item} className="h-16 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] animate-pulse" />
            ))}
          </div>
        ) : feedbackError ? (
          <div
            className="p-4 rounded-xl bg-[#F1DDDD] border border-[#EADBD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#9A5D64]"
            role="alert"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Failed to load reviews</p>
                <p className="text-[11px] mt-0.5">{feedbackError}</p>
              </div>
            </div>
            {onRetryFeedback && (
              <button
                type="button"
                onClick={onRetryFeedback}
                className="px-3 py-1.5 rounded-[10px] bg-white text-[#9A5D64] font-semibold border border-[#EADBD3] hover:bg-[#FAF5F1] self-start sm:self-auto"
              >
                Retry
              </button>
            )}
          </div>
        ) : displayedFeedback.length === 0 ? (
          <p className="text-xs text-[#8B7D76]">
            {ratingFilter !== 'All'
              ? 'No reviews for this rating.'
              : 'No reviews yet. Be the first one!'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {displayedFeedback.map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD] text-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#443631]">
                    {f.studentName}{' '}
                    {f.meal && <span className="text-[#8B7D76] font-normal">• {f.meal}</span>}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#8D5961]" aria-label={`${f.rating} out of 5 stars`}>
                      {'★'.repeat(f.rating)}
                      {'☆'.repeat(5 - f.rating)}
                    </span>
                    {isWarden && onDeleteFeedback && (
                      <button
                        type="button"
                        onClick={() => onDeleteFeedback(f.id)}
                        aria-label={`Delete review by ${f.studentName}`}
                        className="p-1 rounded-lg text-[#9A5D64] hover:bg-[#F1DDDD] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[#756963] leading-relaxed">{f.comment}</p>
                {f.date && <span className="text-[10px] text-[#A0928C]">{f.date}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
