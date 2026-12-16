import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const envFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.env');

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  ALLOW_REGISTRATION: z.preprocess(
    (value) => typeof value === 'string' ? value.trim().toLowerCase() : value,
    z.enum(['true', 'false']).default('true')
  )
});

export function loadConfig(environment) {
  if (environment === undefined) {
    dotenv.config({ path: envFile });
    environment = process.env;
  }

  const parsed = environmentSchema.safeParse(environment);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Invalid server environment configuration. Missing/invalid variable names: ${[...new Set(fields)].join(', ')}`);
  }

  return {
    nodeEnv: parsed.data.NODE_ENV,
    port: parsed.data.PORT,
    mongoUri: parsed.data.MONGODB_URI,
    jwtAccessSecret: parsed.data.JWT_ACCESS_SECRET,
    jwtRefreshSecret: parsed.data.JWT_REFRESH_SECRET,
    clientOrigin: parsed.data.CLIENT_ORIGIN,
    allowRegistration: parsed.data.ALLOW_REGISTRATION === 'true'
  };
}
