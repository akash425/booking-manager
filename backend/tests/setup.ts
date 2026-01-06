// Test setup file
// This runs before all tests

beforeAll(async () => {
  // Set test environment variables if not already set
  if (!process.env['MONGO_URI']) {
    process.env['MONGO_URI'] = process.env['MONGO_URI'] || 'mongodb://localhost:27017/booking-manager-test';
  }
  if (!process.env['JWT_SECRET']) {
    process.env['JWT_SECRET'] = 'test-jwt-secret-key-for-testing-only';
  }
  if (!process.env['PORT']) {
    process.env['PORT'] = '3000';
  }
});

afterAll(async () => {
  // Cleanup after all tests
});

