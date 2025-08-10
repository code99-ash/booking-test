import request from 'supertest';
import { app } from '../src/app';
import sequelize from '../src/config/db';
import Booking from '../src/models/booking.model';
import Property from '../src/models/property.model';
import User from '../src/models/user.model';

describe('Booking API', () => {
    const testUser = {
        email: 'user1@test.com',
        password: 'Test@1234',
        role: 'regular'
    };
    const testUser2 = {
        email: 'user2@test.com',
        password: 'Test@1234',
        role: 'regular'
    };
    let authToken: string;
    let testPropertyId: number;
    let testUserId: number;

  beforeAll(async () => {
    await sequelize.sync({ force: true });
    
    // Create test user
    const user = await User.create(testUser);
    testUserId = user.id;

    // Login to get token
    const loginRes = await request(app)
      .post('/api/v1/users/login')
      .send({ 
        email: testUser.email, 
        password: testUser.password
    });
    authToken = loginRes.body.token;

    // Create test property
    const property = await Property.create({
      title: 'Test Property',
      description: 'Test description',
      pricePerNight: 100,
      availableFrom: '2025-01-01',
      availableTo: '2025-12-31'
    });
    testPropertyId = property.id;
  });

  afterEach(async () => {
    await Booking.destroy({ where: {} });
  });

  describe('POST /bookings', () => {
    it('should create a new booking', async () => {
      const bookingData = {
        propertyId: testPropertyId,
        userName: 'Test User',
        startDate: '2025-06-01',
        endDate: '2025-06-05'
      };

      const res = await request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send(bookingData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.propertyId).toBe(testPropertyId);
      expect(res.body.bookedBy).toBe(testUserId);
    });

    it('should reject overlapping bookings', async () => {
      // Create initial booking
      await Booking.create({
        propertyId: testPropertyId,
        userName: 'First User',
        startDate: '2025-06-01',
        endDate: '2025-06-05',
        bookedBy: testUserId
      });

      // Try overlapping booking
      const res = await request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          propertyId: testPropertyId,
          userName: 'Test User',
          startDate: '2025-06-03',
          endDate: '2025-06-07'
        });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/overlap/);
    });

    it('should validate booking dates', async () => {
      const tests = [
        {
          data: {
            propertyId: testPropertyId,
            userName: 'Test User',
            startDate: '2025-06-10',
            endDate: '2025-06-05' // end before start
          },
          expectedError: 'startDate must be before endDate'
        },
        {
          data: {
            propertyId: testPropertyId,
            userName: 'Test User',
            startDate: '2024-12-01', // before property available
            endDate: '2024-12-05'
          },
          expectedError: 'outside property availability'
        }
      ];

      for (const test of tests) {
        const res = await request(app)
          .post('/api/v1/bookings')
          .set('Authorization', `Bearer ${authToken}`)
          .send(test.data);

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(test.expectedError);
      }
    });
  });

  describe('GET /bookings', () => {
    it('should list all bookings', async () => {
      await Booking.create({
        propertyId: testPropertyId,
        userName: 'Test User',
        startDate: '2025-07-01',
        endDate: '2025-07-05',
        bookedBy: testUserId
      });

      const res = await request(app)
        .get('/api/v1/bookings')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
    });
  });

  describe('DELETE /bookings/:id', () => {
    it('should delete a booking', async () => {
      const booking = await Booking.create({
        propertyId: testPropertyId,
        userName: 'Test User',
        startDate: '2025-08-01',
        endDate: '2025-08-05',
        bookedBy: testUserId
      });

      const res = await request(app)
        .delete(`/api/v1/bookings/${booking.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(204);
      
      const deleted = await Booking.findByPk(booking.id);
      expect(deleted).toBeNull();
    });

    it('should prevent deleting others bookings', async () => {
      // Create another user
      const otherUser = await User.create(testUser2);

      // Create booking as other user
      const booking = await Booking.create({
        propertyId: testPropertyId,
        userName: 'Other User',
        startDate: '2025-09-01',
        endDate: '2025-09-05',
        bookedBy: otherUser.id
      });

      // Try to delete with original user's token
      const res = await request(app)
        .delete(`/api/v1/bookings/${booking.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);
    });
  });
});