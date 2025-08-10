import request from 'supertest';
import { app } from '../src/app';
import sequelize from '../src/config/db';
import Property from '../src/models/property.model';

describe('Property API', () => {
    const testUser = {
        email: 'owner@test.com',
        password: 'Test@1234',
        role: 'admin'
    };

    let authToken: string;
    let testProperty: Property;
    let testUserId: number;

    beforeAll(async () => {
        await sequelize.sync({ force: true });
        
        // Register test user through API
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
        
    
        // Create test property through API
        const propertyRes = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
            title: 'Test Property',
            description: 'Test description',
            pricePerNight: 100,
            availableFrom: '2025-01-01',
            availableTo: '2025-12-31'
        });
    
        testProperty = propertyRes.body;
        
    });

    describe('POST /properties', () => {
        it('should create a new property', async () => {
            const propertyData = {
                title: 'Beach Villa',
                description: 'Luxury villa with ocean view',
                pricePerNight: 250,
                availableFrom: '2025-01-01',
                availableTo: '2025-12-31'
            };

            const res = await request(app)
                .post('/api/v1/properties')
                .set('Authorization', `Bearer ${authToken}`)
                .send(propertyData);

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('id');
            expect(res.body.title).toBe(propertyData.title);
            expect(res.body.createdBy).toBe(testUserId);
        });

        it('should reject invalid property data', async () => {
            const res = await request(app)
                .post('/api/v1/properties')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    title: '', // Invalid empty title
                    description: 'Short',
                    pricePerNight: -100 // Invalid negative price
                });

            expect(res.status).toBe(400);
        });
    });

    // describe('GET /properties', () => {
    //     it('should list all properties', async () => {
    //         // Create additional property directly in DB
    //         await Property.create({
    //             title: 'Second Property',
    //             description: 'Another property',
    //             pricePerNight: 150,
    //             availableFrom: '2025-01-01',
    //             availableTo: '2025-12-31',
    //             createdBy: testUserId
    //         });

    //         const res = await request(app)
    //             .get('/api/v1/properties');

    //         expect(res.status).toBe(200);
    //         expect(Array.isArray(res.body)).toBe(true);
    //         expect(res.body.length).toBe(2);
    //     });
    // });

    // describe('GET /properties/:id', () => {
    //     it('should get a property by ID', async () => {
    //         const res = await request(app)
    //             .get(`/api/v1/properties/${testProperty.id}`);

    //         expect(res.status).toBe(200);
    //         expect(res.body.id).toBe(testProperty.id);
    //         });

    //         it('should return 404 for non-existent property', async () => {
    //         const res = await request(app)
    //             .get('/api/v1/properties/9999');

    //         expect(res.status).toBe(404);
    //     });
    // });

    // describe('PUT /properties/:id', () => {
    //     it('should update a property', async () => {
    //         const updates = {
    //             title: 'Updated Beach Villa',
    //             pricePerNight: 300
    //         };

    //         const res = await request(app)
    //             .put(`/api/v1/properties/${testProperty.id}`)
    //             .set('Authorization', `Bearer ${authToken}`)
    //             .send(updates);

    //         expect(res.status).toBe(200);
    //         expect(res.body.title).toBe(updates.title);
    //     });

    //     it('should reject unauthorized updates', async () => {
    //         // Register regular user through API
    //         const registerRes = await request(app)
    //             .post('/api/v1/users/register')
    //             .send({
    //                 email: 'regular@test.com',
    //                 password: 'Test@1234',
    //                 role: 'user'
    //             });
        
    //         // Login to get regular user token
    //         const loginRes = await request(app)
    //             .post('/api/v1/users/login')
    //             .send({
    //                 email: 'regular@test.com',
    //                 password: 'Test@1234'
    //             });
            
    //         const regularToken = loginRes.body.token;
        
    //         const res = await request(app)
    //             .put(`/api/v1/properties/${testProperty.id}`)
    //             .set('Authorization', `Bearer ${regularToken}`)
    //             .send({ title: 'Unauthorized Update' });
        
    //         expect(res.status).toBe(403);
    //     });
    // });

    // describe('DELETE /properties/:id', () => {
    //     it('should delete a property', async () => {
    //     // Create temp property through API
    //     const createRes = await request(app)
    //         .post('/api/v1/properties')
    //         .set('Authorization', `Bearer ${authToken}`)
    //         .send({
    //         title: 'Temp Property',
    //         description: 'To be deleted',
    //         pricePerNight: 100,
    //         availableFrom: '2025-01-01',
    //         availableTo: '2025-12-31'
    //         });

    //     const res = await request(app)
    //         .delete(`/api/v1/properties/${createRes.body.id}`)
    //         .set('Authorization', `Bearer ${authToken}`);

    //     expect(res.status).toBe(204);

    //     // Verify deletion
    //     const checkRes = await request(app)
    //         .get(`/api/v1/properties/${createRes.body.id}`);
        
    //     expect(checkRes.status).toBe(404);
    //     });
    // });

    // describe('GET /properties/:id/availability', () => {
    //     it('should get property availability', async () => {
    //     // Create test bookings directly
    //     await Booking.bulkCreate([
    //         {
    //         propertyId: testProperty.id,
    //         userId: testUserId,
    //         startDate: '2025-01-02',
    //         endDate: '2025-01-04',
    //         totalPrice: 200,
    //         status: 'confirmed'
    //         },
    //         {
    //         propertyId: testProperty.id,
    //         userId: testUserId,
    //         startDate: '2025-01-06',
    //         endDate: '2025-01-08',
    //         totalPrice: 200,
    //         status: 'confirmed'
    //         }
    //     ]);

    //     const res = await request(app)
    //         .get(`/api/v1/properties/${testProperty.id}/availability`);

    //     expect(res.status).toBe(200);
    //     expect(res.body.availability).toEqual([
    //         { from: '2025-01-01', to: '2025-01-02' },
    //         { from: '2025-01-05', to: '2025-01-06' },
    //         { from: '2025-01-09', to: '2025-01-10' }
    //     ]);
    //     });

    //     it('should return empty array for fully booked property', async () => {
    //     await Booking.create({
    //         propertyId: testProperty.id,
    //         userId: testUserId,
    //         startDate: '2025-01-01',
    //         endDate: '2025-01-10',
    //         totalPrice: 900,
    //         status: 'confirmed'
    //     });

    //     const res = await request(app)
    //         .get(`/api/v1/properties/${testProperty.id}/availability`);

    //     expect(res.status).toBe(200);
    //     expect(res.body.availability).toEqual([]);
    //     });
    // });
});