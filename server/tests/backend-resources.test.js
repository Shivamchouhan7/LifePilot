import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { Application } from '../src/models/Application.js';
import { getNextDueDate } from '../src/utils/taskRecurrence.js';
import { createTestApp } from './helpers/setup.js';

async function register(app, email) {
  const response = await request(app).post('/api/auth/register').send({
    name: 'Resource Tester',
    email,
    password: 'resource-test-password-123'
  });
  return { response, token: response.body.data.accessToken };
}

describe('entity API workflows', () => {
  it('requires authentication and rejects unknown task fields', async () => {
    const app = createTestApp();
    const unauthorized = await request(app).get('/api/tasks');
    const { token } = await register(app, 'task-validation@example.com');
    const invalid = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Review plans', userId: '000000000000000000000000' });

    expect(unauthorized.status).toBe(401);
    expect(unauthorized.body.error.code).toBe('UNAUTHENTICATED');
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('stamps completion and creates one recurring task only once', async () => {
    const app = createTestApp();
    const { token } = await register(app, 'recurrence@example.com');
    const headers = { Authorization: `Bearer ${token}` };
    const created = await request(app).post('/api/tasks').set(headers).send({
      title: 'Weekly review',
      dueAt: '2026-03-30T15:00:00.000Z',
      recurring: 'weekly'
    });
    const firstUpdate = await request(app).patch(`/api/tasks/${created.body.data.id}`)
      .set(headers).send({ status: 'completed' });
    const duplicateUpdate = await request(app).patch(`/api/tasks/${created.body.data.id}`)
      .set(headers).send({ status: 'completed' });
    const list = await request(app).get('/api/tasks?limit=500').set(headers);

    expect(created.status).toBe(201);
    expect(firstUpdate.body.data.completedAt).toBeTruthy();
    expect(duplicateUpdate.status).toBe(200);
    expect(list.body.meta.total).toBe(2);
    expect(list.body.data.filter((task) => task.status === 'todo')).toHaveLength(1);
    expect(list.body.data.find((task) => task.status === 'todo').dueAt).toBe('2026-04-06T15:00:00.000Z');
  });

  it('does not spawn a recurring task when recurrence is cleared during completion', async () => {
    const app = createTestApp();
    const { token } = await register(app, 'recurrence-disabled@example.com');
    const headers = { Authorization: `Bearer ${token}` };
    const created = await request(app).post('/api/tasks').set(headers).send({
      title: 'Stop recurring',
      dueAt: '2026-03-30T15:00:00.000Z',
      recurring: 'weekly'
    });

    await request(app).patch(`/api/tasks/${created.body.data.id}`)
      .set(headers).send({ status: 'completed', recurring: null });
    const list = await request(app).get('/api/tasks?limit=500').set(headers);

    expect(list.body.meta.total).toBe(1);
    expect(list.body.data[0].status).toBe('completed');
  });

  it('isolates entity reads by owner and appends application status history', async () => {
    const app = createTestApp();
    const owner = await register(app, 'owner@example.com');
    const other = await register(app, 'other@example.com');
    const created = await request(app).post('/api/applications')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ company: 'Northstar', jobTitle: 'Engineer' });
    const denied = await request(app).get(`/api/applications/${created.body.data.id}`)
      .set('Authorization', `Bearer ${other.token}`);
    const missingStatus = await request(app).patch(`/api/applications/${created.body.data.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ statusNote: 'A note without a status transition' });
    const updated = await request(app).patch(`/api/applications/${created.body.data.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ status: 'applied', statusNote: 'Submitted application' });

    expect(denied.status).toBe(404);
    expect(missingStatus.status).toBe(400);
    expect(updated.body.data.statusHistory).toHaveLength(2);
    expect(updated.body.data.statusHistory[1].note).toBe('Submitted application');
    expect(await Application.countDocuments()).toBe(1);
  });

  it('creates defaults on settings read and derives calendar events from tasks', async () => {
    const app = createTestApp();
    const { token } = await register(app, 'settings-calendar@example.com');
    const headers = { Authorization: `Bearer ${token}` };
    const settings = await request(app).get('/api/settings').set(headers);
    const updated = await request(app).patch('/api/settings').set(headers).send({ theme: 'light' });
    const event = await request(app).post('/api/events').set(headers).send({
      title: 'Planning session',
      start: '2026-03-30T15:00:00.000Z',
      end: '2026-03-30T16:00:00.000Z'
    });
    await request(app).post('/api/tasks').set(headers).send({
      title: 'Calendar task',
      dueAt: '2026-03-30T14:00:00.000Z'
    });
    const calendar = await request(app).get(
      '/api/calendar/events?start=2026-03-30T00%3A00%3A00.000Z&end=2026-03-31T00%3A00%3A00.000Z'
    ).set(headers);

    expect(settings.body.data.profile.email).toBe('settings-calendar@example.com');
    expect(updated.body.data.theme).toBe('light');
    expect(event.status).toBe(201);
    expect(calendar.body.data.map((item) => item.title)).toContain('Task: Calendar task');
    expect(calendar.body.data.map((item) => item.title)).toContain('Planning session');
  });

  it('lists standalone events with pagination and owner isolation', async () => {
    const app = createTestApp();
    const owner = await register(app, 'event-list-owner@example.com');
    const other = await register(app, 'event-list-other@example.com');
    const ownerHeaders = { Authorization: `Bearer ${owner.token}` };
    const unauthorized = await request(app).get('/api/events');
    const invalidQuery = await request(app).get('/api/events?limit=501').set(ownerHeaders);

    await request(app).post('/api/events').set(ownerHeaders).send({
      title: 'Event one',
      start: '2026-03-30T15:00:00.000Z',
      end: '2026-03-30T16:00:00.000Z'
    });
    await request(app).post('/api/events').set(ownerHeaders).send({
      title: 'Event two',
      start: '2026-03-31T15:00:00.000Z',
      end: '2026-03-31T16:00:00.000Z'
    });

    const page = await request(app).get('/api/events?limit=1&page=2').set(ownerHeaders);
    const isolated = await request(app).get('/api/events?limit=1').set({
      Authorization: `Bearer ${other.token}`
    });

    expect(unauthorized.status).toBe(401);
    expect(invalidQuery.status).toBe(400);
    expect(page.status).toBe(200);
    expect(page.body.meta).toEqual({ page: 2, limit: 1, total: 2 });
    expect(page.body.data).toHaveLength(1);
    expect(page.body.data[0].userId).toBeUndefined();
    expect(isolated.body.meta.total).toBe(0);
    expect(isolated.body.data).toEqual([]);
  });
});

describe('monthly recurrence date arithmetic', () => {
  it('clamps a month-end date to February while preserving its time', () => {
    const next = getNextDueDate(new Date(2026, 0, 31, 15, 30), 'monthly');

    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(1);
    expect(next.getDate()).toBe(28);
    expect(next.getHours()).toBe(15);
    expect(next.getMinutes()).toBe(30);
  });
});
