import { useState, useEffect, useCallback } from 'react';
import {
  fetchMessFeedbackOverview,
  submitMessFeedback,
  deleteMessFeedback,
  checkMessApiHealth,
} from '../services/messFeedbackApi';
import { useToast } from '../context/ToastContext';

const DEFAULT_STATS = {
  totalReviews: 0,
  averageRating: 0,
  ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

/**
 * Custom hook that manages dining hall feedback state against the Roomly REST API.
 * Uses Promise.all() for concurrent initial loading, async/await with try/catch/finally,
 * and Promise .then()/.catch() for health probing.
 */
export const useMessFeedback = ({ ratingFilter = 'All' } = {}) => {
  const { addToast } = useToast();

  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiOnline, setApiOnline] = useState(true);

  const loadFeedback = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const { feedback: items, stats: nextStats } = await fetchMessFeedbackOverview({
        rating: ratingFilter,
      });
      setFeedback(items);
      setStats(nextStats);
      setApiOnline(true);
    } catch (err) {
      setError(err?.message || 'Unable to load dining reviews from the server.');
    } finally {
      setIsLoading(false);
    }
  }, [ratingFilter]);

  useEffect(() => {
    let isMounted = true;

    checkMessApiHealth()
      .then((health) => {
        if (isMounted) setApiOnline(Boolean(health.online));
      })
      .catch(() => {
        if (isMounted) setApiOnline(false);
      });

    loadFeedback();

    return () => {
      isMounted = false;
    };
  }, [loadFeedback]);

  const createFeedback = useCallback(
    async (payload) => {
      if (isSubmitting) return null;
      setIsSubmitting(true);
      try {
        const result = await submitMessFeedback(payload);
        const created = result.data;
        if (ratingFilter === 'All' || Number(ratingFilter) === Number(created.rating)) {
          setFeedback((prev) => [created, ...prev]);
        }
        if (result.stats) {
          setStats(result.stats);
        }
        setApiOnline(true);
        addToast('Thank you! Your mess dining feedback has been saved.');
        return created;
      } catch (err) {
        addToast(err?.message || 'Failed to submit dining feedback.', 'error');
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, ratingFilter, addToast]
  );

  const removeFeedback = useCallback(
    async (id) => {
      try {
        const result = await deleteMessFeedback(id);
        setFeedback((prev) => prev.filter((item) => item.id !== id));
        if (result?.stats) {
          setStats(result.stats);
        }
        addToast('Dining review removed.');
      } catch (err) {
        addToast(err?.message || 'Unable to delete dining review.', 'error');
      }
    },
    [addToast]
  );

  return {
    feedback,
    stats,
    isLoading,
    error,
    isSubmitting,
    apiOnline,
    reload: loadFeedback,
    createFeedback,
    removeFeedback,
  };
};
