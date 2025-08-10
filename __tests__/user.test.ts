import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../src/app';
import User from '../src/models/user.model';

describe('User Model and API', () => {
  const testUser = {
    email: 'test@example.com',
    password: 'Test@1234',
  };

  beforeAll(async () => {
    await User.sync({ force: true });
  });

  beforeEach(async () => {
    await User.destroy({ where: {} });
  });

  describe('Model Methods', () => {
    it('should hash password before creating', async () => {
      const user = await User.create(testUser);
      expect(user.password).not.toBe(testUser.password);
      expect(await bcrypt.compare(testUser.password, user.password)).toBe(true);
    });

    it('should hash password when updating', async () => {
      const user = await User.create(testUser);
      const originalHash = user.password;
      user.password = 'NewPassword123';
      await user.save();
      expect(user.password).not.toBe(originalHash);
      expect(await bcrypt.compare('NewPassword123', user.password)).toBe(true);
    });

    it('should validate password correctly', async () => {
      const user = await User.create(testUser);
      expect(await user.validatePassword(testUser.password)).toBe(true);
      expect(await user.validatePassword('wrongpassword')).toBe(false);
    });
  });

  describe('API Endpoints', () => {
    it('POST /auth/register - should create a new user', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.email).toBe(testUser.email);
      expect(res.body).not.toHaveProperty('password');
    });

    it('POST /auth/login - should authenticate user', async () => {
      await User.create(testUser);
      const res = await request(app)
        .post('/api/v1/users/login')
        .send(testUser);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
    });

    it('GET /users/me - should return current user', async () => {
      // Register and login to get token
      await request(app).post('/api/v1/users/register').send(testUser);
      const loginRes = await request(app)
        .post('/api/v1/users/login')
        .send(testUser);

      const res = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${loginRes.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe(testUser.email);
    });
  });

  describe('Validation', () => {
    it('should require email', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send({ password: 'Test@1234' });

      expect(res.status).toBe(400);
    });

    it('should require valid email format', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send({ email: 'invalid', password: 'Test@1234' });

      expect(res.status).toBe(400);
    });

    it('should enforce unique email', async () => {
      await User.create(testUser);
      const res = await request(app)
        .post('/api/v1/users/register')
        .send(testUser);

      expect(res.status).toBe(409);
    });
  });
});