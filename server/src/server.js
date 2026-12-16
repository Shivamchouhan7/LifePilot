import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { loadConfig } from './config/env.js';

const config = loadConfig();
try {
  await connectDatabase(config.mongoUri);
  createApp(config).listen(config.port, () => {
    console.log(`LifePilot API listening on port ${config.port}.`);
  });
} catch (error) {
  const errorName = error instanceof Error ? error.name : 'UnknownError';
  const errorCode = typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code)
    ? `, code ${error.code}`
    : '';
  console.error(`LifePilot API startup failed (${errorName}${errorCode}); check database availability.`);
  process.exitCode = 1;
}
