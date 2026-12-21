/**
 * Zero-setup development mode: starts an in-memory MongoDB and the API.
 * Data is lost when the process stops. Use a real MONGODB_URI for anything persistent.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { start } from './server.js';

const mongo = await MongoMemoryServer.create();
console.log('In-memory MongoDB started (data is not persisted)');
await start(mongo.getUri('spendwise'));
