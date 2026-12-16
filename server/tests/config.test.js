import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config/env.js';

const validEnvironment = {
  NODE_ENV: 'test',
  MONGODB_URI: 'mongodb://localhost/test',
  JWT_ACCESS_SECRET: 'access-secret-that-is-at-least-32-characters',
  JWT_REFRESH_SECRET: 'refresh-secret-that-is-at-least-32-characters'
};

describe('server environment validation', () => {
  it('applies safe defaults and parses the registration flag', () => {
    const config = loadConfig(validEnvironment);

    expect(config.port).toBe(3000);
    expect(config.clientOrigin).toBe('http://localhost:5173');
    expect(config.allowRegistration).toBe(true);
    expect(loadConfig({ ...validEnvironment, ALLOW_REGISTRATION: 'false' }).allowRegistration).toBe(false);
    expect(loadConfig({ ...validEnvironment, ALLOW_REGISTRATION: 'FALSE' }).allowRegistration).toBe(false);
  });

  it('rejects missing configuration and short JWT secrets without exposing values', () => {
    expect(() => loadConfig({ NODE_ENV: 'test' })).toThrow(/MONGODB_URI/);
    expect(() => loadConfig({
      ...validEnvironment,
      JWT_ACCESS_SECRET: 'too-short-secret'
    })).toThrow(/JWT_ACCESS_SECRET/);
  });
});
