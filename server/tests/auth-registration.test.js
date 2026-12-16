import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { RefreshToken } from '../src/models/RefreshToken.js';
import { hashRefreshToken } from '../src/utils/tokens.js';
import { createTestApp } from './helpers/setup.js';

const registration = {
  name: 'Taylor Example',
  email: 'Taylor@example.com',
  password: 'secure-password-123'
};

function refreshCookie(response) {
  return response.headers['set-cookie']?.[0]?.split(';')[0];
}

describe('registration and login', () => {
  it('registers with a public response and stores only a hash of the refresh cookie', async () => {
    const response = await request(createTestApp()).post('/api/auth/register').send(registration);
    const rawToken = refreshCookie(response).slice('lp_refresh='.length);
    const storedToken = await RefreshToken.findOne({ userId: response.body.data.user.id });

    expect(response.status).toBe(201);
    expect(response.body.data.user).toMatchObject({
      name: registration.name,
      email: 'taylor@example.com'
    });
    expect(response.body.data.user.id).toBeTruthy();
    expect(response.body.data.accessToken).toBeTruthy();
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(storedToken.tokenHash).toBe(hashRefreshToken(rawToken));
    expect(storedToken.tokenHash).not.toBe(rawToken);
    expect(refreshCookie(response)).toMatch(/^lp_refresh=/);
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(response.headers['set-cookie'][0]).toContain('SameSite=Lax');
    expect(response.headers['set-cookie'][0]).toContain('Path=/api/auth');
  });

  it('logs in with the normalized email and expected response shape', async () => {
    const app = createTestApp();
    await request(app).post('/api/auth/register').send(registration);
    const response = await request(app).post('/api/auth/login').send({
      email: 'TAYLOR@example.com',
      password: registration.password
    });

    expect(response.status).toBe(200);
    expect(Object.keys(response.body.data).sort()).toEqual(['accessToken', 'user']);
    expect(response.body.data.user.email).toBe('taylor@example.com');
    expect(refreshCookie(response)).toMatch(/^lp_refresh=/);
  });

  it('rejects duplicate email addresses regardless of case', async () => {
    const app = createTestApp();
    await request(app).post('/api/auth/register').send(registration);
    const response = await request(app).post('/api/auth/register').send({
      ...registration,
      email: 'TAYLOR@example.com'
    });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('CONFLICT');
  });

  it('rejects invalid input and unknown object keys', async () => {
    const app = createTestApp();
    const shortPassword = await request(app).post('/api/auth/register').send({
      ...registration,
      password: 'short'
    });
    const unknownKey = await request(app).post('/api/auth/register').send({
      ...registration,
      userId: 'attacker-controlled'
    });

    expect(shortPassword.status).toBe(400);
    expect(shortPassword.body.error.code).toBe('VALIDATION_ERROR');
    expect(unknownKey.status).toBe(400);
    expect(unknownKey.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('uses the same generic message for unknown accounts and wrong passwords', async () => {
    const app = createTestApp();
    await request(app).post('/api/auth/register').send(registration);
    const wrongPassword = await request(app).post('/api/auth/login').send({
      email: registration.email,
      password: 'not-the-password'
    });
    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'missing@example.com',
      password: registration.password
    });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error.message).toBe('Invalid email or password.');
    expect(unknownEmail.body.error.message).toBe(wrongPassword.body.error.message);
  });

  it('blocks registration when registration is disabled', async () => {
    const response = await request(createTestApp({ allowRegistration: false }))
      .post('/api/auth/register')
      .send(registration);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });
});
