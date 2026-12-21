import { env } from '../src/config/env.js';
import { startFromEnv } from '../src/server.js';

describe('startFromEnv', () => {
  const saved = { mongoUri: env.mongoUri, inMemoryDb: env.inMemoryDb };
  afterEach(() => Object.assign(env, saved));

  it('fails fast when neither MONGODB_URI nor IN_MEMORY_DB is set', async () => {
    Object.assign(env, { mongoUri: '', inMemoryDb: false });
    await expect(startFromEnv()).rejects.toThrow('No database configured');
  });
});
