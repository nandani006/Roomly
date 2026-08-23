import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Star } from 'lucide-react';

export const MessFeedbackModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { addMessFeedback } = useHostel();

  const [rating, setRating] = useState(5);
  const [meal, setMeal] = useState('Dinner');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    addMessFeedback({
      studentName: user?.name || 'Rahul Sharma',
      meal,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0],
    });
    setComment('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dining Feedback & Review"
      subtitle="Help the kitchen team improve food quality and hygiene"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Meal Session
          </label>
          <select
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
            value={meal}
            onChange={(e) => setMeal(e.target.value)}
          >
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Snacks">Evening Snacks</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Food Quality Rating
          </label>
          <div className="flex items-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 text-[#8D5961] hover:scale-110 transition-transform"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= rating ? 'fill-current text-[#8D5961]' : 'text-[#EADBD3]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-[#443631] mb-1">
            Review / Suggestions
          </label>
          <textarea
            rows={3}
            required
            placeholder="Share your experience about taste, freshness or hygiene..."
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary shadow-subtle"
          >
            Submit Feedback
          </button>
        </div>
      </form>
    </Modal>
  );
};
