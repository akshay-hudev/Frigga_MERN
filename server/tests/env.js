// Runs before any test module is imported (ESM imports are hoisted, so this cannot live in the test files).
process.env.NODE_ENV = 'test';
