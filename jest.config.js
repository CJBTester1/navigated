module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  testMatch: ['**/tests/**/*.test.js'],
  setupFiles: ['./tests/helpers/setup.js'],
  clearMocks: true,
};
