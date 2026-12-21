/**
 * Zero-setup development mode: starts an in-memory MongoDB, the API, and a demo account.
 * Data is lost when the process stops. Use a real MONGODB_URI for anything persistent.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { start } from './server.js';
import { DEMO_ACCOUNT, seedDemoData } from './seed.js';

const mongo = await MongoMemoryServer.create();
console.log('In-memory MongoDB started (data is not persisted)');
await start(mongo.getUri('spendwise'));
await seedDemoData();
console.log(`Demo account: ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}`);
