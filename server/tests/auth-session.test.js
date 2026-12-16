import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers/setup.js';

const credentials = {
  name: 'Morgan Example',
  email: 'morgan@example.com',
  password: 'original-password-123'
};

function bearer(response) {
  return `Bearer ${response.body.data.accessToken}`;
}

function refreshCookie(response) {
  return response.headers['set-cookie'][0].split(';')[0];
}

async function register(app) {
  return request(app).post('/api/auth/register').send(credentials);
}

describe('authenticated sessions', () => {
  it('returns 401 for missing, invalid, and expired access tokens', async () => {
    const app = createTestApp();
    const missing = await request(app).get('/api/auth/me');
    const invalid = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid');
    const expiredToken = jwt.sign(
      { sub: '000000000000000000000000' },
      'test-access-secret-that-is-at-least-32-characters',
      { expiresIn: -1 }
    );
    const expired = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect([missing.status, invalid.status, expired.status]).toEqual([401, 401, 401]);
  });

  it('returns the authenticated user without server-owned fields', async () => {
    const app = createTestApp();
    const created = await register(app);
    const response = await request(app).get('/api/auth/me').set('Authorization', bearer(created));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { user: created.body.data.user }
    });
  });

  it('rotates refresh tokens and revokes all sessions when a token is reused', async () => {
    const app = createTestApp();
    const created = await register(app);
    const firstCookie = refreshCookie(created);
    const rotated = await request(app).post('/api/auth/refresh').set('Cookie', firstCookie);
    const secondCookie = refreshCookie(rotated);

    expect(rotated.status).toBe(200);
    expect(secondCookie).not.toBe(firstCookie);

    const replay = await request(app).post('/api/auth/refresh').set('Cookie', firstCookie);
    const revokedSuccessor = await request(app).post('/api/auth/refresh').set('Cookie', secondCookie);
    expect(replay.status).toBe(401);
    expect(revokedSuccessor.status).toBe(401);
  });

  it('revokes the refresh session on logout', async () => {
    const app = createTestApp();
    const created = await register(app);
    const cookie = refreshCookie(created);
    const logout = await request(app).post('/api/auth/logout')
      .set('Authorization', bearer(created))
      .set('Cookie', cookie);
    const refresh = await request(app).post('/api/auth/refresh').set('Cookie', cookie);

    expect(logout.status).toBe(204);
    expect(refresh.status).toBe(401);
  });

  it('changes the password, revokes old sessions, and issues a new session', async () => {
    const app = createTestApp();
    const created = await register(app);
    const oldCookie = refreshCookie(created);
    const changed = await request(app).patch('/api/auth/password')
      .set('Authorization', bearer(created))
      .send({ currentPassword: credentials.password, newPassword: 'new-password-456' });
    const newRefresh = await request(app).post('/api/auth/refresh')
      .set('Cookie', refreshCookie(changed));
    const oldRefresh = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);
    const successorAfterReplay = await request(app).post('/api/auth/refresh')
      .set('Cookie', refreshCookie(newRefresh));
    const oldLogin = await request(app).post('/api/auth/login').send({
      email: credentials.email,
      password: credentials.password
    });
    const newLogin = await request(app).post('/api/auth/login').send({
      email: credentials.email,
      password: 'new-password-456'
    });

    expect(changed.status).toBe(200);
    expect(changed.body.data.accessToken).toBeTruthy();
    expect(newRefresh.status).toBe(200);
    expect(oldRefresh.status).toBe(401);
    expect(successorAfterReplay.status).toBe(401);
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });
});
