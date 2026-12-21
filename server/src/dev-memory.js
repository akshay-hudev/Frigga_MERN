/**
 * Zero-setup development mode: starts an in-memory MongoDB, the API, and a demo account.
 * Data is lost when the process stops. Use a real MONGODB_URI for anything persistent.
 * Same code path as `IN_MEMORY_DB=true npm start`, but always in memory.
 */
import { startInMemory } from './server.js';

await startInMemory();
