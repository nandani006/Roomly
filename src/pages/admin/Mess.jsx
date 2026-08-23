import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Edit2,
  Coffee,
  Sun,
  Cookie,
  Moon,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { EditMenuModal } from '../../components/mess/EditMenuModal';
import { MessFeedbackModal } from '../../components/mess/MessFeedbackModal';

export const Mess = () => {
  const { mess } = useHostel();
  const { role } = useAuth();
  const isStudent = role === 'student';

  const [isEditMenuOpen, setIsEditMenuOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Wednesday');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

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

          {/* Only Warden & Admin can edit the menu */}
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

      {/* Today's 4 Main Meals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Breakfast */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <Coffee className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold font-heading text-[#443631]">Breakfast</h2>
              </div>
              <span className="text-[10px] text-[#8B7D76]">{mess.today.breakfast.timing}</span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-xs font-semibold text-[#8D5961] block mb-1">
                ★ {mess.today.breakfast.highlight}
              </span>
              <p className="text-xs text-[#756963] leading-relaxed">
                {mess.today.breakfast.items.join(' • ')}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Lunch */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <Sun className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold font-heading text-[#443631]">Lunch</h2>
              </div>
              <span className="text-[10px] text-[#8B7D76]">{mess.today.lunch.timing}</span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-xs font-semibold text-[#8D5961] block mb-1">
                ★ {mess.today.lunch.highlight}
              </span>
              <p className="text-xs text-[#756963] leading-relaxed">
                {mess.today.lunch.items.join(' • ')}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Evening Snacks */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <Cookie className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold font-heading text-[#443631]">Evening Snacks</h2>
              </div>
              <span className="text-[10px] text-[#8B7D76]">{mess.today.snacks.timing}</span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-xs font-semibold text-[#8D5961] block mb-1">
                ★ {mess.today.snacks.highlight}
              </span>
              <p className="text-xs text-[#756963] leading-relaxed">
                {mess.today.snacks.items.join(' • ')}
              </p>
            </div>
          </div>
        </div>

        {/* 4. Dinner */}
        <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-5 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FAF5F1] text-[#8D5961]">
                  <Moon className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold font-heading text-[#443631]">Dinner</h2>
              </div>
              <span className="text-[10px] text-[#8B7D76]">{mess.today.dinner.timing}</span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-xs font-semibold text-[#8D5961] block mb-1">
                ★ {mess.today.dinner.highlight}
              </span>
              <p className="text-xs text-[#756963] leading-relaxed">
                {mess.today.dinner.items.join(' • ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Menu Schedule with 4 Meals */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] p-6 shadow-[0_8px_20px_rgba(88,67,59,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold font-heading text-[#443631]">
              Weekly Menu Schedule (4 Meals Daily)
            </h3>
            <p className="text-xs text-[#8B7D76]">Rotational balanced nutrition menu</p>
          </div>

          {!isStudent && (
            <button
              type="button"
              onClick={() => setIsEditMenuOpen(true)}
              className="text-xs font-semibold text-[#8D5961] hover:underline"
            >
              Edit {selectedDay} Menu →
            </button>
          )}
        </div>

        {/* Days tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#EEE4DD]">
          {daysOfWeek.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-[11px] transition-all whitespace-nowrap ${
                selectedDay === day
                  ? 'bg-[#8D5961] text-white shadow-xs'
                  : 'bg-[#FAF5F1] text-[#756963] hover:text-[#443631] hover:bg-[#F5EBE6]'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* 4 meal boxes for the selected day */}
        {mess.weeklyMenu[selectedDay] && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold uppercase text-[#8D5961] block mb-1">Breakfast</span>
              <p className="text-xs text-[#443631] leading-relaxed">{mess.weeklyMenu[selectedDay].breakfast}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold uppercase text-[#8D5961] block mb-1">Lunch</span>
              <p className="text-xs text-[#443631] leading-relaxed">{mess.weeklyMenu[selectedDay].lunch}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold uppercase text-[#8D5961] block mb-1">Evening Snacks</span>
              <p className="text-xs text-[#443631] leading-relaxed">{mess.weeklyMenu[selectedDay].snacks}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF5F1] border border-[#EEE4DD]">
              <span className="text-[10px] font-bold uppercase text-[#8D5961] block mb-1">Dinner</span>
              <p className="text-xs text-[#443631] leading-relaxed">{mess.weeklyMenu[selectedDay].dinner}</p>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <EditMenuModal
        isOpen={isEditMenuOpen}
        onClose={() => setIsEditMenuOpen(false)}
      />

      <MessFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  );
};
