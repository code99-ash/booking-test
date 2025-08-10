import request from 'supertest';
import { app } from '../src/app';
import sequelize from '../src/config/db';
import Booking from '../src/models/booking.model';
import User from '../src/models/user.model';

describe('Property Availability API', () => {
  const testUsers = {
    admin: {
      email: 'admin@property.com',
      password: 'Test@1234',
      role: 'admin'
    },
    regular: {
      email: 'user@property.com',
      password: 'Test@1234',
      role: 'regular'
    }
  };

  const testProperty = {
    title: 'Lakeside Cabin',
    description: 'Cozy cabin by the lake',
    pricePerNight: 150,
    availableFrom: '2025-01-01',
    availableTo: '2025-12-31'
  };

  let adminToken: string;
  let userToken: string;
  let propertyId: number;
  let adminId: number;
  let regularId: number;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create test users directly to avoid API issues
    const adminUser = await User.create(testUsers.admin);
    const regularUser = await User.create(testUsers.regular);
    adminId = adminUser.id;
    regularId = regularUser.id;

    // Get auth tokens
    adminToken = (await request(app)
      .post('/api/v1/users/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      })).body.token;

    userToken = (await request(app)
      .post('/api/v1/users/login')
      .send({
        email: testUsers.regular.email,
        password: testUsers.regular.password
      })).body.token;

    // Create test property
    const propertyRes = await request(app)
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(testProperty);
      
    propertyId = propertyRes.body.id;
  });

  beforeEach(async () => {
    // Clear all bookings before each test
    await Booking.destroy({ where: {} });
  });


  describe('GET /properties/:id/availability', () => {
    it('should return full availability when no bookings exist', async () => {
      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2025-06-01', 
          to: '2025-06-07'
        });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([{
        from: '2025-06-01',
        to: '2025-06-07'
      }]);
    });

    it('should show available slots between bookings', async () => {
      // Create bookings directly to avoid API validation issues
      await Booking.create({
        propertyId,
        userId: adminId,
        startDate: '2025-06-02',
        endDate: '2025-06-04',
        status: 'confirmed'
      });

      await Booking.create({
        propertyId,
        userId: regularId,
        startDate: '2025-06-05',
        endDate: '2025-06-06',
        status: 'confirmed'
      });

      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2025-06-01', 
          to: '2025-06-07'
        });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([
        { from: '2025-06-01', to: '2025-06-02' },
        { from: '2025-06-04', to: '2025-06-05' },
        { from: '2025-06-06', to: '2025-06-07' }
      ]);
    });

    it('should return empty array when fully booked', async () => {
      await Booking.create({
        propertyId,
        userId: adminId,
        startDate: '2025-06-01',
        endDate: '2025-06-07',
        status: 'confirmed'
      });

      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2025-06-01', 
          to: '2025-06-07'
        });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([]);
    });

    it('should handle back-to-back bookings', async () => {
      await Booking.create({
        propertyId,
        userId: adminId,
        startDate: '2025-06-01',
        endDate: '2025-06-03',
        status: 'confirmed'
      });

      await Booking.create({
        propertyId,
        userId: regularId,
        startDate: '2025-06-03',
        endDate: '2025-06-07',
        status: 'confirmed'
      });

      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2025-06-01', 
          to: '2025-06-07'
        });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([]);
    });

    it('should return 400 for invalid date range', async () => {
      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2025-06-10', 
          to: '2025-06-01'
        });

      expect(res.status).toBe(400);
    });

    it('should return 400 when dates exceed property availability', async () => {
      const res = await request(app)
        .get(`/api/v1/properties/${propertyId}/availability`)
        .query({ 
          from: '2024-12-25', 
          to: '2026-01-05'
        });

      expect(res.status).toBe(400);
    });

    it('should return 404 for non-existent property', async () => {
      const res = await request(app)
        .get('/api/v1/properties/9999/availability')
        .query({ 
          from: '2025-06-01', 
          to: '2025-06-07'
        });

      expect(res.status).toBe(404);
    });
  });
});