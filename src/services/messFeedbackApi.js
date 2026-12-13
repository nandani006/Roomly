const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const buildUrl = (path, queryParams = {}) => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const search = new URLSearchParams();
  Object.entries(queryParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return `${API_BASE_URL}${cleanPath}${qs ? `?${qs}` : ''}`;
};

/**
 * Parses fetch() HTTP responses, throws structured ApiError on non-2xx status,
 * and handles empty responses safely.
 */
const parseApiResponse = async (response) => {
  if (response.status === 204) {
    return null;
  }

  let payload = null;
  const contentType = response.headers?.get?.('content-type') || '';

  if (typeof response.text === 'function') {
    const text = await response.text();
    if (text && text.trim()) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { raw: text };
      }
    }
  } else if (typeof response.json === 'function' && contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.message ||
      `Request failed with HTTP ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  return payload;
};

/**
 * GET /api/mess-feedback
 * Fetches dining hall reviews from the REST API.
 */
export const fetchMessFeedback = async (filters = {}) => {
  const url = buildUrl('/mess-feedback', filters);
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const payload = await parseApiResponse(response);
  if (!payload || !Array.isArray(payload.data)) {
    return [];
  }
  return payload.data;
};

/**
 * GET /api/mess-stats
 * Fetches aggregate dining hall rating metrics from the REST API.
 */
export const fetchMessStats = async () => {
  const url = buildUrl('/mess-stats');
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const payload = await parseApiResponse(response);
  return (
    payload?.data || {
      totalReviews: 0,
      averageRating: 0,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    }
  );
};

/**
 * Loads feedback entries and aggregate rating statistics concurrently via Promise.all().
 */
export const fetchMessFeedbackOverview = async (filters = {}) => {
  const [feedback, stats] = await Promise.all([
    fetchMessFeedback(filters),
    fetchMessStats(),
  ]);
  return { feedback, stats };
};

/**
 * POST /api/mess-feedback
 * Persists a new student dining feedback entry to the REST API.
 */
export const submitMessFeedback = async (feedbackPayload) => {
  const url = buildUrl('/mess-feedback');
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(feedbackPayload),
  });
  const payload = await parseApiResponse(response);
  if (!payload || !payload.data) {
    throw new ApiError('Unexpected empty response when saving feedback.', 500);
  }
  return payload;
};

/**
 * DELETE /api/mess-feedback/:id
 * Removes a dining feedback entry (Warden moderation).
 */
export const deleteMessFeedback = async (id) => {
  const url = buildUrl(`/mess-feedback/${encodeURIComponent(id)}`);
  const response = await fetch(url, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  return parseApiResponse(response);
};

/**
 * GET /api/health
 * Checks REST API availability using explicit Promise .then() / .catch() chaining.
 */
export const checkMessApiHealth = () => {
  return fetch(buildUrl('/health'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
    .then((res) => parseApiResponse(res))
    .then((data) => ({ online: data?.status === 'ok', ...data }))
    .catch((err) => ({
      online: false,
      error: err?.message || 'Mess API unreachable',
    }));
};
