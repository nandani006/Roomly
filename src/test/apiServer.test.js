import { describe, it, expect } from 'vitest';
import { createMessApiHandler } from '../../api/server.js';

const invokeHandler = async (handler, { method = 'GET', url = '/api/mess-feedback', body } = {}) => {
  const headers = {};
  let statusCode = 200;
  let responseBody = '';

  const req = {
    method,
    url,
    body,
    on: () => {},
  };

  const res = {
    setHeader: (k, v) => {
      headers[k.toLowerCase()] = v;
    },
    end: (chunk) => {
      responseBody = chunk || '';
    },
    get statusCode() {
      return statusCode;
    },
    set statusCode(code) {
      statusCode = code;
    },
  };

  await handler(req, res);
  return {
    status: statusCode,
    headers,
    json: responseBody ? JSON.parse(responseBody) : null,
  };
};

describe('Roomly Mess REST API handler', () => {
  it('handles GET /api/mess-feedback, POST /api/mess-feedback validation & creation, and DELETE', async () => {
    const handler = createMessApiHandler();

    const listRes = await invokeHandler(handler, { method: 'GET', url: '/api/mess-feedback' });
    expect(listRes.status).toBe(200);
    expect(listRes.json.data).toHaveLength(3);

    const invalidPost = await invokeHandler(handler, {
      method: 'POST',
      url: '/api/mess-feedback',
      body: { studentName: 'Rahul', meal: 'Lunch', rating: 5, comment: 'Too short' },
    });
    expect(invalidPost.status).toBe(400);
    expect(invalidPost.json.error).toMatch(/at least 10 characters/i);

    const validPost = await invokeHandler(handler, {
      method: 'POST',
      url: '/api/mess-feedback',
      body: {
        studentName: 'Rahul Sharma',
        meal: 'Dinner',
        rating: 4,
        comment: 'Rajma and roti were served hot and fresh today.',
      },
    });
    expect(validPost.status).toBe(201);
    expect(validPost.json.data.studentName).toBe('Rahul Sharma');
    expect(validPost.json.stats.totalReviews).toBe(4);

    const statsRes = await invokeHandler(handler, { method: 'GET', url: '/api/mess-stats' });
    expect(statsRes.status).toBe(200);
    expect(statsRes.json.data.totalReviews).toBe(4);

    const delRes = await invokeHandler(handler, {
      method: 'DELETE',
      url: `/api/mess-feedback/${validPost.json.data.id}`,
    });
    expect(delRes.status).toBe(200);
    expect(delRes.json.stats.totalReviews).toBe(3);

    const healthRes = await invokeHandler(handler, { method: 'GET', url: '/api/health' });
    expect(healthRes.status).toBe(200);
    expect(healthRes.json.status).toBe('ok');

    const emptyRes = await invokeHandler(handler, {
      method: 'GET',
      url: '/api/mess-feedback?empty=true',
    });
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.json.data).toEqual([]);
    expect(emptyRes.json.count).toBe(0);

    const simErrRes = await invokeHandler(handler, {
      method: 'GET',
      url: '/api/mess-feedback?simulateError=true',
    });
    expect(simErrRes.status).toBe(500);
    expect(simErrRes.json.error).toMatch(/simulated server failure/i);

    const missingDeleteRes = await invokeHandler(handler, {
      method: 'DELETE',
      url: '/api/mess-feedback/FB-DOES-NOT-EXIST',
    });
    expect(missingDeleteRes.status).toBe(404);
  });
});
