import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useHostel } from '../../context/HostelContext';

export const EditMenuModal = ({ isOpen, onClose }) => {
  const { mess, updateWeeklyDayMenu } = useHostel();

  const [selectedDay, setSelectedDay] = useState('Monday');
  const [formData, setFormData] = useState({
    breakfast: mess.weeklyMenu?.Monday?.breakfast || 'Poha, Bread, Butter, Milk, Banana',
    lunch: mess.weeklyMenu?.Monday?.lunch || 'Dal, Rice, Roti, Paneer, Salad',
    snacks: mess.weeklyMenu?.Monday?.snacks || 'Tea, Samosa',
    dinner: mess.weeklyMenu?.Monday?.dinner || 'Rajma, Rice, Roti, Mixed Vegetable, Curd'
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    if (!isOpen) return;
    const dayData = mess.weeklyMenu?.[selectedDay] || {};
    setFormData({
      breakfast: dayData.breakfast || '',
      lunch: dayData.lunch || '',
      snacks: dayData.snacks || '',
      dinner: dayData.dinner || '',
    });
    setErrorMsg('');
    setIsSubmitting(false);
  }, [isOpen, selectedDay, mess.weeklyMenu]);

  const handleDayChange = (day) => {
    setSelectedDay(day);
    setErrorMsg('');
    const dayData = mess.weeklyMenu[day] || {};
    setFormData({
      breakfast: dayData.breakfast || '',
      lunch: dayData.lunch || '',
      snacks: dayData.snacks || '',
      dinner: dayData.dinner || ''
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const { breakfast, lunch, snacks, dinner } = formData;
    if (!breakfast.trim() || !lunch.trim() || !snacks.trim() || !dinner.trim()) {
      setErrorMsg('Please fill in all 4 meal sessions before saving.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      updateWeeklyDayMenu(selectedDay, {
        breakfast: breakfast.trim(),
        lunch: lunch.trim(),
        snacks: snacks.trim(),
        dinner: dinner.trim(),
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Mess Menu"
      subtitle="Update meals served for any day of the week."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSave} className="space-y-4" noValidate>
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] text-xs font-medium border border-[#EAD9D5]" role="alert">
            {errorMsg}
          </div>
        )}
        {/* Day selection */}
        <div>
          <label className="block text-xs font-semibold text-[#443631] mb-1.5">
            Select Day of the Week
          </label>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {daysOfWeek.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDayChange(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedDay === d
                    ? 'bg-[#8D5961] text-white shadow-xs'
                    : 'bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] hover:text-[#443631]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Meal Form Fields */}
        <div className="space-y-3 pt-2 text-xs">
          {/* Breakfast */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Breakfast (07:30 AM - 09:30 AM)
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.breakfast}
              onChange={(e) => setFormData({ ...formData, breakfast: e.target.value })}
              placeholder="e.g. Indori Poha, Bread Butter, Milk, Fruit"
            />
          </div>

          {/* Lunch */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Lunch (12:30 PM - 02:30 PM)
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.lunch}
              onChange={(e) => setFormData({ ...formData, lunch: e.target.value })}
              placeholder="e.g. Steamed Rice, Dal Tadka, Roti, Paneer, Salad"
            />
          </div>

          {/* Evening Snacks */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Evening Snacks (05:00 PM - 06:15 PM)
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.snacks}
              onChange={(e) => setFormData({ ...formData, snacks: e.target.value })}
              placeholder="e.g. Tea, Samosa with Mint Chutney"
            />
          </div>

          {/* Dinner */}
          <div>
            <label className="block font-semibold text-[#443631] mb-1">
              Dinner (07:30 PM - 09:30 PM)
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.dinner}
              onChange={(e) => setFormData({ ...formData, dinner: e.target.value })}
              placeholder="e.g. Basmati Rice, Rajma Masala, Roti, Curd, Sweet"
            />
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 border-t border-[#EEE4DD] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex items-center gap-1.5 shadow-subtle disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : 'Save Menu'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
