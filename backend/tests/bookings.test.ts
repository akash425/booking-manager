import request from 'supertest';
import app from '../src/index';
import { connectDB, disconnectDB } from '../src/db';
import { Booking } from '../src/models/booking';
import { authRoutes } from '../src/routes/auth';
import { bookingRoutes } from '../src/routes/bookings';

describe('Bookings API Integration Tests', () => {
  let authToken: string;

  beforeAll(async () => {
    // Set test environment variables
    process.env['MONGO_URI'] = process.env['MONGO_URI'] || 'mongodb://localhost:27017/booking-manager-test';
    process.env['JWT_SECRET'] = process.env['JWT_SECRET'] || 'test-jwt-secret-key-for-testing-only';

    // Connect to test database
    await connectDB();

    // Register routes on the app instance
    await app.register(authRoutes);
    await app.register(bookingRoutes);

    // Wait for app to be ready
    await app.ready();

    // Get authentication token for protected routes
    const loginResponse = await request(app.server)
      .post('/auth/login')
      .send({
        username: 'admin',
        password: 'password',
      });

    if (loginResponse.status === 200 && loginResponse.body.token) {
      authToken = loginResponse.body.token;
    } else {
      throw new Error('Failed to obtain auth token for tests');
    }
  });

  afterAll(async () => {
    // Clean up: remove all test bookings
    await Booking.deleteMany({});
    // Disconnect from database
    await disconnectDB();
    // Close Fastify app
    await app.close();
  });

  beforeEach(async () => {
    // Clear bookings before each test
    await Booking.deleteMany({});
  });

  describe('POST /bookings', () => {
    it('should successfully create a booking and return 201 with DB insert', async () => {
      const bookingData = {
        customerName: 'John Doe',
        date: '2024-12-25',
        time: '14:30',
        notes: 'Window seat preferred',
      };

      const response = await request(app.server)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send(bookingData)
        .expect(201);

      // Assert response structure
      expect(response.body).toHaveProperty('_id');
      expect(response.body.customerName).toBe(bookingData.customerName);
      expect(response.body.time).toBe(bookingData.time);
      expect(response.body.notes).toBe(bookingData.notes);
      expect(response.body.status).toBe('pending'); // Default status
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      // Assert database insert
      const bookingInDb = await Booking.findById(response.body._id);
      expect(bookingInDb).toBeTruthy();
      expect(bookingInDb?.customerName).toBe(bookingData.customerName);
      expect(bookingInDb?.time).toBe(bookingData.time);
      expect(bookingInDb?.notes).toBe(bookingData.notes);
    });

    it('should return 400 for invalid POST with missing required fields', async () => {
      const invalidBookingData = {
        customerName: 'John Doe',
        // Missing date and time
      };

      const response = await request(app.server)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidBookingData)
        .expect(400);

      // Assert error response structure
      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');

      // Assert no booking was created in database
      const bookingsCount = await Booking.countDocuments();
      expect(bookingsCount).toBe(0);
    });
  });

  describe('PATCH /bookings/:id', () => {
    it('should update booking status and return updated booking', async () => {
      // First, create a booking
      const booking = new Booking({
        customerName: 'Jane Smith',
        date: new Date('2024-12-26'),
        time: '10:00',
        status: 'pending',
      });
      const savedBooking = await booking.save();

      // Update the booking status
      const updateResponse = await request(app.server)
        .patch(`/bookings/${savedBooking._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      // Assert response shows updated status
      expect(updateResponse.body.status).toBe('confirmed');
      expect(updateResponse.body._id).toBe(savedBooking._id.toString());
      expect(updateResponse.body.customerName).toBe('Jane Smith');

      // Assert database was updated
      const updatedBooking = await Booking.findById(savedBooking._id);
      expect(updatedBooking?.status).toBe('confirmed');
      expect(updatedBooking?.customerName).toBe('Jane Smith');
    });
  });
});

