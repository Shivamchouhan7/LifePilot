import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers/setup.js';
import { sanitize } from '../src/middleware/sanitize.js';

describe('request hardening', () => {
  it('recursively strips dollar-prefixed and dotted keys from body, query, and params', () => {
    const req = {
      body: { safe: { '$gt': 1, 'nested.key': 2, keep: [{ '$where': 'x', value: true }] } },
      query: { '$ne': 'x', search: { 'bad.key': 'x', good: 'y' } },
      params: { id: 'one', '$ignored': 'value' }
    };
    let continued = false;
    sanitize(req, {}, () => { continued = true; });

    expect(continued).toBe(true);
    expect(req.body).toEqual({ safe: { keep: [{ value: true }] } });
    expect(req.query).toEqual({ search: { good: 'y' } });
    expect(req.params).toEqual({ id: 'one' });
  });

  it('strips an operator key before strict registration validation', async () => {
    const response = await request(createTestApp()).post('/api/auth/register').send({
      name: 'Casey Example',
      email: 'casey@example.com',
      password: 'secure-password-789',
      '$where': 'this.passwordHash'
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe('casey@example.com');
  });

  it('strips operator keys from query strings before strict query validation', async () => {
    const response = await request(createTestApp()).get('/api/health?%24ne=1');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });

  it('returns the auth rate-limit error after ten requests in a window', async () => {
    const app = createTestApp();
    const responses = [];
    for (let index = 0; index < 11; index += 1) {
      responses.push(await request(app).post('/api/auth/login').send({}));
    }

    expect(responses.slice(0, 10).every((response) => response.status === 400)).toBe(true);
    expect(responses[10].status).toBe(429);
    expect(responses[10].body.error.code).toBe('RATE_LIMITED');
  });
});
