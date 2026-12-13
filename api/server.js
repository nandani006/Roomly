import http from 'node:http';
import { pathToFileURL } from 'node:url';

const INITIAL_FEEDBACK = [
  {
    id: 'FB-101',
    studentName: 'Rahul Sharma',
    hostel: 'Rose Hostel',
    room: '203',
    meal: 'Breakfast',
    rating: 5,
    date: '2026-08-19',
    comment: 'Poha today was fresh, warm and had great seasoning. Loved the crunch of peanuts and sev!',
    createdAt: '2026-08-19T08:45:00.000Z',
  },
  {
    id: 'FB-102',
    studentName: 'Priya Mehta',
    hostel: 'Maple Hostel',
    room: '102',
    meal: 'Lunch',
    rating: 4,
    date: '2026-08-18',
    comment: 'Paneer quality in lunch was soft and fresh. Please consider adding curd daily in lunch.',
    createdAt: '2026-08-18T13:20:00.000Z',
  },
  {
    id: 'FB-103',
    studentName: 'Arjun Kapoor',
    hostel: 'Nightingale Hostel',
    room: '101',
    meal: 'Dinner',
    rating: 5,
    date: '2026-08-17',
    comment: 'Sunday Dum Biryani and Gulab Jamun were awesome! Mess staff is very polite and hygienic.',
    createdAt: '2026-08-17T20:15:00.000Z',
  },
];

const ALLOWED_MEALS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(payload));
};

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Request payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body'));
      }
    });
    req.on('error', reject);
  });

const computeStats = (items) => {
  const totalReviews = items.length;
  const averageRating = totalReviews
    ? Number((items.reduce((sum, item) => sum + Number(item.rating || 0), 0) / totalReviews).toFixed(1))
    : 0;

  const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  items.forEach((item) => {
    const r = Number(item.rating);
    if (ratingBreakdown[r] !== undefined) {
      ratingBreakdown[r] += 1;
    }
  });

  return {
    totalReviews,
    averageRating,
    ratingBreakdown,
    lastUpdated: new Date().toISOString(),
  };
};

/**
 * Creates a reusable Node HTTP / Connect-compatible REST API handler
 * for Roomly dining feedback endpoints.
 */
export const createMessApiHandler = (initialItems = INITIAL_FEEDBACK) => {
  let feedbackStore = initialItems.map((item) => ({ ...item }));

  return async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();

    if (method === 'OPTIONS') {
      sendJson(res, 204, null);
      return;
    }

    const rawUrl = req.url || '/';
    const parsedUrl = new URL(rawUrl, 'http://localhost');
    const rawPath = parsedUrl.pathname.replace(/\/+$/, '') || '/';
    const pathname = rawPath.startsWith('/api') ? rawPath : `/api${rawPath === '/' ? '' : rawPath}`;

    if (parsedUrl.searchParams.get('simulateError') === 'true') {
      sendJson(res, 500, { error: 'Simulated server failure while processing mess feedback request.' });
      return;
    }

    if (method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'roomly-mess-feedback-api',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (method === 'GET' && pathname === '/api/mess-feedback') {
      if (parsedUrl.searchParams.get('empty') === 'true') {
        sendJson(res, 200, { data: [], count: 0 });
        return;
      }

      const ratingParam = parsedUrl.searchParams.get('rating');
      const mealParam = parsedUrl.searchParams.get('meal');

      let results = [...feedbackStore];
      if (ratingParam && ratingParam !== 'All') {
        const ratingNum = Number(ratingParam);
        results = results.filter((item) => Number(item.rating) === ratingNum);
      }
      if (mealParam && mealParam !== 'All') {
        results = results.filter((item) => (item.meal || '').toLowerCase() === mealParam.toLowerCase());
      }

      sendJson(res, 200, {
        data: results,
        count: results.length,
      });
      return;
    }

    if (method === 'GET' && pathname === '/api/mess-stats') {
      sendJson(res, 200, {
        data: computeStats(feedbackStore),
      });
      return;
    }

    if (method === 'POST' && pathname === '/api/mess-feedback') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        sendJson(res, 400, { error: err.message || 'Malformed JSON payload.' });
        return;
      }

      const studentName = String(body.studentName || '').trim();
      const meal = String(body.meal || 'Dinner').trim();
      const rating = Number(body.rating);
      const comment = String(body.comment || '').trim();

      if (studentName.length < 2) {
        sendJson(res, 400, { error: 'Student name is required (minimum 2 characters).' });
        return;
      }
      if (!ALLOWED_MEALS.includes(meal)) {
        sendJson(res, 400, { error: `Meal must be one of: ${ALLOWED_MEALS.join(', ')}.` });
        return;
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        sendJson(res, 400, { error: 'Rating must be an integer between 1 and 5.' });
        return;
      }
      if (comment.length < 10) {
        sendJson(res, 400, { error: 'Review comment must be at least 10 characters long.' });
        return;
      }

      const newRecord = {
        id: `FB-${Date.now()}`,
        studentName,
        hostel: body.hostel ? String(body.hostel).trim() : 'Hostel Resident',
        room: body.room ? String(body.room).trim() : '--',
        meal,
        rating,
        comment,
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      };

      feedbackStore = [newRecord, ...feedbackStore];
      sendJson(res, 201, {
        data: newRecord,
        stats: computeStats(feedbackStore),
      });
      return;
    }

    if (method === 'DELETE' && pathname.startsWith('/api/mess-feedback/')) {
      const targetId = pathname.replace('/api/mess-feedback/', '').trim();
      const exists = feedbackStore.some((item) => item.id === targetId);
      if (!exists) {
        sendJson(res, 404, { error: `Feedback record "${targetId}" not found.` });
        return;
      }
      feedbackStore = feedbackStore.filter((item) => item.id !== targetId);
      sendJson(res, 200, {
        deletedId: targetId,
        stats: computeStats(feedbackStore),
      });
      return;
    }

    sendJson(res, 404, { error: `Route ${method} ${pathname} not found.` });
  };
};

// Start standalone HTTP server when executed directly: `node api/server.js`
const isDirectRun =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  const PORT = Number(process.env.PORT) || 3001;
  const handler = createMessApiHandler();
  const server = http.createServer(handler);
  server.listen(PORT, () => {
    console.log(`Roomly Mess Feedback REST API listening on http://localhost:${PORT}/api`);
  });
}
