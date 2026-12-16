import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../../src/app.js';

const accessSecret = 'test-access-secret-that-is-at-least-32-characters';
const refreshSecret = 'test-refresh-secret-that-is-at-least-32-characters';

export function createTestApp(overrides = {}) {
  return createApp({
    nodeEnv: 'test',
    port: 3000,
    mongoUri: 'mongodb-memory-server',
    jwtAccessSecret: accessSecret,
    jwtRefreshSecret: refreshSecret,
    clientOrigin: 'http://localhost:5173',
    allowRegistration: true,
    ...overrides
  });
}

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 300000);

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
