import request from 'supertest';
import { app } from '../src/app';
import sequelize from '../src/config/db';
import Booking from '../src/models/booking.model';
import Property from '../src/models/property.model';
import User from '../src/models/user.model';

describe('Property API', () => {
    const testUser = {
        email: 'owner@test.com',
        password: 'Test@1234',
        role: 'admin'
    };

    const testPropertyData = {
        title: 'Test Property',
        description: 'Test description',
        pricePerNight: 100,
        availableFrom: '2025-01-01',
        availableTo: '2025-12-31'
    };

    let authToken: string;
    let testProperty: Property;
    let testUserId: number;

    beforeAll(async () => {
        await sequelize.sync({ force: true }); // Reset DB
    });

    beforeEach(async () => {
        // Clean up and recreate test data for each test
        await Booking.destroy({ where: {} });
        await Property.destroy({ where: {} });
        await User.destroy({ where: {} });

        // Register test user
        const registerRes = await request(app)
        .post('/api/v1/users/register')
        .send(testUser);
        testUserId = registerRes.body.id;

        // Login to get token
        const loginRes = await request(app)
        .post('/api/v1/users/login')
        .send({
            email: testUser.email,
            password: testUser.password
        });
        authToken = loginRes.body.token;

        // Create test property
        const propertyRes = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testPropertyData);
        testProperty = propertyRes.body;
    });

    afterAll(async () => {
        await sequelize.close(); // Close DB connection
    });

    describe('POST /properties', () => {
        it('should create a new property', async () => {
        const res = await request(app)
            .post('/api/v1/properties')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
            title: 'Beach Villa',
            description: 'Luxury villa with ocean view',
            pricePerNight: 250,
            availableFrom: '2025-01-01',
            availableTo: '2025-12-31'
            });

        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            title: 'Beach Villa',
            createdBy: testUserId
        });
        });

        it('should reject invalid property data', async () => {
        const res = await request(app)
            .post('/api/v1/properties')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
            title: '', // Invalid
            pricePerNight: -100 // Invalid
            });

        expect(res.status).toBe(400);
        });
    });

    it('should list all properties', async () => {
        // Create first property
        await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testPropertyData);
    
        // Create second property
        await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
            title: 'Second Property',
            pricePerNight: 150,
            availableFrom: '2025-01-01',
            availableTo: '2025-12-31'
        });
    
        const res = await request(app).get('/api/v1/properties');
        expect(res.body).toHaveLength(2);
    });

    describe('GET /properties/:id', () => {
        it('should get a property by ID', async () => {
        const res = await request(app)
            .get(`/api/v1/properties/${testProperty.id}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(testProperty.id);
        });

        it('should return 404 for non-existent property', async () => {
        const res = await request(app).get('/api/v1/properties/9999');
        expect(res.status).toBe(404);
        });
    });

    describe('PUT /properties/:id', () => {
        it('should update a property', async () => {
        const res = await request(app)
            .put(`/api/v1/properties/${testProperty.id}`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({ title: 'Updated Title' });

        expect(res.status).toBe(200);
        expect(res.body.title).toBe('Updated Title');
        });

        it('should reject unauthorized updates', async () => {
        // Create regular user
        await request(app)
            .post('/api/v1/users/register')
            .send({
            email: 'regular@test.com',
            password: 'Test@1234',
            role: 'regular'
            });

        // Login as regular user
        const loginRes = await request(app)
            .post('/api/v1/users/login')
            .send({
            email: 'regular@test.com',
            password: 'Test@1234'
            });

        const res = await request(app)
            .put(`/api/v1/properties/${testProperty.id}`)
            .set('Authorization', `Bearer ${loginRes.body.token}`)
            .send({ title: 'Unauthorized Update' });

        expect(res.status).toBe(403);
        });
    });

    describe('DELETE /properties/:id', () => {
        it('should delete a property', async () => {
            const createRes = await request(app)
              .post('/api/v1/properties')
              .set('Authorization', `Bearer ${authToken}`)
              .send(testPropertyData);
          
            const deleteRes = await request(app)
              .delete(`/api/v1/properties/${createRes.body.id}`) // Ensure ID is properly passed
              .set('Authorization', `Bearer ${authToken}`);
          
            expect(deleteRes.status).toBe(204);
        });
    
        it('should return 404 for non-existent property', async () => {
            const res = await request(app)
                .delete('/api/v1/properties/9999')
                .set('Authorization', `Bearer ${authToken}`);
        
            expect(res.status).toBe(404);
            expect(res.body.message).toBe('Property not found');
        });
    
        it('should reject unauthorized requests', async () => {
        // Create regular user
        await request(app)
            .post('/api/v1/users/register')
            .send({
                email: 'regular@test.com',
                password: 'Test@1234',
                role: 'regular'
            });
    
        // Login as regular user
        const loginRes = await request(app)
            .post('/api/v1/users/login')
            .send({
                email: 'regular@test.com',
                password: 'Test@1234'
            });
    
        // Attempt to delete property
        const res = await request(app)
            .delete(`/api/v1/properties/${testProperty.id}`)
            .set('Authorization', `Bearer ${loginRes.body.token}`);
    
        expect(res.status).toBe(403);
        });
    });

  describe('GET /properties/:id/availability', () => {
    it('should show available date ranges', async () => {
      // Create bookings
      await Booking.bulkCreate([
        {
          propertyId: testProperty.id,
          userId: testUserId,
          startDate: '2025-01-02',
          endDate: '2025-01-04',
          totalPrice: 200,
          status: 'confirmed'
        },
        {
          propertyId: testProperty.id,
          userId: testUserId,
          startDate: '2025-01-06',
          endDate: '2025-01-08',
          totalPrice: 200,
          status: 'confirmed'
        }
      ]);

      const res = await request(app)
        .get(`/api/v1/properties/${testProperty.id}/availability`)
        .query({ from: '2025-01-01', to: '2025-01-10' });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([
        { from: '2025-01-01', to: '2025-01-02' },
        { from: '2025-01-05', to: '2025-01-06' },
        { from: '2025-01-09', to: '2025-01-10' }
      ]);
    });

    it('should return empty array when fully booked', async () => {
      await Booking.create({
        propertyId: testProperty.id,
        userId: testUserId,
        startDate: '2025-01-01',
        endDate: '2025-01-10',
        totalPrice: 900,
        status: 'confirmed'
      });

      const res = await request(app)
        .get(`/api/v1/properties/${testProperty.id}/availability`)
        .query({ from: '2025-01-01', to: '2025-01-10' });

      expect(res.status).toBe(200);
      expect(res.body.availability).toEqual([]);
    });
  });
});