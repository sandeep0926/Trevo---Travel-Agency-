export default {
  testEnvironment: 'node',
  transform: {},
  globalSetup: './__tests__/mongoSetup.js',
  globalTeardown: './__tests__/mongoTeardown.js',
  testMatch: ['**/__tests__/**/*.test.js'],
  testTimeout: 30000,
}
