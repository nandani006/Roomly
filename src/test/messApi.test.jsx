import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudentMess } from '../pages/student/StudentMess';
import { Mess } from '../pages/warden/Mess';
import { renderWithProviders, seedAuthenticatedSession } from './testUtils';

const createJsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('Mess REST API loading, error handling, and POST submission', () => {
  it('shows loading state, handles API error with retry, and renders fetched reviews', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('student');

    let attempt = 0;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const urlStr = String(url);
      if (urlStr.includes('/api/health')) {
        return Promise.resolve(createJsonResponse({ status: 'ok' }));
      }
      if (urlStr.includes('/api/mess-feedback')) {
        attempt += 1;
        if (attempt === 1) {
          return Promise.resolve(createJsonResponse({ error: 'Database offline' }, 500));
        }
        return Promise.resolve(
          createJsonResponse({
            data: [
              {
                id: 'FB-500',
                studentName: 'Kabir Nair',
                meal: 'Lunch',
                rating: 5,
                comment: 'Dal Tadka and jeera rice were delicious today!',
                date: '2026-12-14',
              },
            ],
            count: 1,
          })
        );
      }
      if (urlStr.includes('/api/mess-stats')) {
        return Promise.resolve(
          createJsonResponse({
            data: { totalReviews: 1, averageRating: 5, ratingBreakdown: { 5: 1 } },
          })
        );
      }
      return Promise.resolve(createJsonResponse({}, 404));
    });

    renderWithProviders(<StudentMess />, { initialEntries: ['/student/mess'] });

    // Initial loading indicator appears
    expect(screen.getByText(/loading dining reviews/i)).toBeInTheDocument();

    // First attempt returns HTTP 500 -> error banner + Retry button shown
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/database offline/i);
    });

    // Click Retry -> succeeds and displays fetched data
    await user.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(screen.getByText(/dal tadka and jeera rice were delicious today!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/kabir nair/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalled();
  });

  it('handles empty feedback list and submits a new review via POST', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('student');

    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options = {}) => {
      const urlStr = String(url);
      if (urlStr.includes('/api/health')) {
        return Promise.resolve(createJsonResponse({ status: 'ok' }));
      }
      if (urlStr.includes('/api/mess-feedback') && (options.method || 'GET') === 'GET') {
        return Promise.resolve(createJsonResponse({ data: [], count: 0 }));
      }
      if (urlStr.includes('/api/mess-stats')) {
        return Promise.resolve(
          createJsonResponse({
            data: { totalReviews: 0, averageRating: 0, ratingBreakdown: {} },
          })
        );
      }
      if (urlStr.includes('/api/mess-feedback') && options.method === 'POST') {
        const parsed = JSON.parse(options.body);
        return Promise.resolve(
          createJsonResponse(
            {
              data: {
                id: 'FB-NEW',
                ...parsed,
                date: '2026-12-14',
              },
              stats: { totalReviews: 1, averageRating: parsed.rating },
            },
            201
          )
        );
      }
      return Promise.resolve(createJsonResponse({}, 404));
    });

    renderWithProviders(<StudentMess />, { initialEntries: ['/student/mess'] });

    await waitFor(() => {
      expect(screen.getByText(/no reviews yet/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /review food/i }));
    await user.type(
      screen.getByLabelText(/review \/ suggestions/i),
      'Hot chapatis and fresh paneer sabzi served on time.'
    );
    await user.click(screen.getByRole('button', { name: /submit feedback/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/hot chapatis and fresh paneer sabzi served on time\./i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/from 1 review\(s\)/i)).toBeInTheDocument();
  });

  it('prevents duplicate POST submissions and allows warden to DELETE a review', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('warden');

    let resolvePost;
    let postCalls = 0;
    let deleteCalls = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options = {}) => {
      const urlStr = String(url);
      const method = options.method || 'GET';
      if (urlStr.includes('/api/health')) {
        return Promise.resolve(createJsonResponse({ status: 'ok' }));
      }
      if (urlStr.includes('/api/mess-feedback') && method === 'GET') {
        return Promise.resolve(
          createJsonResponse({
            data: [
              {
                id: 'FB-901',
                studentName: 'Priya Mehta',
                meal: 'Dinner',
                rating: 4,
                comment: 'Fresh rotis and dal served at dinner tonight.',
                date: '2026-12-14',
              },
            ],
            count: 1,
          })
        );
      }
      if (urlStr.includes('/api/mess-stats')) {
        return Promise.resolve(
          createJsonResponse({
            data: { totalReviews: 1, averageRating: 4, ratingBreakdown: { 4: 1 } },
          })
        );
      }
      if (urlStr.includes('/api/mess-feedback') && method === 'POST') {
        postCalls += 1;
        const parsed = JSON.parse(options.body);
        return new Promise((resolve) => {
          resolvePost = () =>
            resolve(
              createJsonResponse(
                {
                  data: { id: 'FB-902', ...parsed, date: '2026-12-14' },
                  stats: { totalReviews: 2, averageRating: 4.5 },
                },
                201
              )
            );
        });
      }
      if (urlStr.includes('/api/mess-feedback/FB-901') && method === 'DELETE') {
        deleteCalls += 1;
        return Promise.resolve(
          createJsonResponse({
            deletedId: 'FB-901',
            stats: { totalReviews: 1, averageRating: 5 },
          })
        );
      }
      return Promise.resolve(createJsonResponse({}, 404));
    });

    renderWithProviders(<Mess />, { initialEntries: ['/warden/mess'] });

    await waitFor(() => {
      expect(screen.getByText(/fresh rotis and dal served at dinner tonight\./i)).toBeInTheDocument();
    });

    // Open feedback modal and test duplicate-submit prevention
    await user.click(screen.getByRole('button', { name: /dining feedback/i }));
    await user.type(
      screen.getByLabelText(/review \/ suggestions/i),
      'Great hygiene and hot breakfast served every morning.'
    );
    const submitBtn = screen.getByRole('button', { name: /submit feedback/i });
    await user.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /submitting\.\.\./i })).toBeDisabled();
    });
    await user.click(screen.getByRole('button', { name: /submitting\.\.\./i }));
    expect(postCalls).toBe(1);

    resolvePost();

    await waitFor(() => {
      expect(screen.getByText(/great hygiene and hot breakfast served every morning\./i)).toBeInTheDocument();
    });

    // Delete existing review as warden
    await user.click(screen.getByRole('button', { name: /delete review by priya mehta/i }));
    await waitFor(() => {
      expect(screen.queryByText(/fresh rotis and dal served at dinner tonight\./i)).not.toBeInTheDocument();
    });
    expect(deleteCalls).toBe(1);
  });
});
