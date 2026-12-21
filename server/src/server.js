import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { DEMO_ACCOUNT, seedDemoData } from './seed.js';

export async function start(mongoUri = env.mongoUri) {
  await connectDB(mongoUri);
  const server = createApp().listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  return server;
}

/** Starts an embedded MongoDB, the API on it, and the demo account. Data resets on every restart. */
export async function startInMemory() {
  // Imported lazily so a normal start with MONGODB_URI never loads it.
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  // 0.25 GB is the smallest WiredTiger cache mongod accepts; it keeps us inside a 512 MB instance.
  const mongo = await MongoMemoryServer.create({ instance: { args: ['--wiredTigerCacheSizeGB', '0.25'] } });
  console.log('In-memory MongoDB started: data resets on every restart');
  const server = await start(mongo.getUri('spendwise'));
  await seedDemoData();
  console.log(`Demo account: ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}`);
  return server;
}

/** MONGODB_URI always wins; otherwise IN_MEMORY_DB=true opts into the in-memory demo database. */
export async function startFromEnv() {
  if (env.mongoUri) return start(env.mongoUri);
  if (env.inMemoryDb) return startInMemory();
  throw new Error(
    'No database configured: set MONGODB_URI, or IN_MEMORY_DB=true for a throwaway demo database that resets on every restart.'
  );
}

// Run directly (`node src/server.js`), not when imported by dev-memory.js.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startFromEnv().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}
