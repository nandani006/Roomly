import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { submitMessFeedback } from '../../services/messFeedbackApi';

export const MessFeedbackModal = ({ isOpen, onClose, onSubmitFeedback }) => {
  const { user } = useAuth();

  const [rating, setRating] = useState(5);
  const [meal, setMeal] = useState('Dinner');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 10) {
      setError('Please write at least 10 characters.');
      return;
    }
    if (trimmedComment.length > 500) {
      setError('Feedback cannot exceed 500 characters.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    const payload = {
      studentName: user?.name || 'Rahul Sharma',
      hostel: user?.hostel || 'Hostel Resident',
      room: user?.room || '--',
      meal,
      rating,
      comment: trimmedComment,
    };

    try {
      if (onSubmitFeedback) {
        await onSubmitFeedback(payload);
      } else {
        await submitMessFeedback(payload);
      }
      setComment('');
      setRating(5);
      onClose();
    } catch (err) {
      setError(err?.message || 'Unable to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dining Feedback & Review"
      subtitle="Help the kitchen team improve food quality and hygiene"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
        <div>
          <label htmlFor="feedback-meal" className="block font-semibold text-[#443631] mb-1">
            Meal Session
          </label>
          <select
            id="feedback-meal"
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
          <span className="block font-semibold text-[#443631] mb-1">
            Food Quality Rating
          </span>
          <div className="flex items-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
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
          <label htmlFor="feedback-comment" className="block font-semibold text-[#443631] mb-1">
            Review / Suggestions
          </label>
          <textarea
            id="feedback-comment"
            rows={3}
            required
            placeholder="Share your experience about taste, freshness or hygiene..."
            className="w-full px-3.5 py-2 rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError('');
            }}
          />
          <div className="flex justify-between mt-1">
            <span className="text-[11px] text-[#9A5D64]" role={error ? 'alert' : undefined}>
              {error}
            </span>
            <span className="text-[11px] text-[#8B7D76]">{comment.length} characters</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary shadow-subtle disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
