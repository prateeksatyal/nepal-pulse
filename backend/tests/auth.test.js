const request = require('supertest');
const { app, setupTestDb } = require('./setup');

describe('Feature: Authentication & Authorization', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Sarah Connor',
          email: 'sarah.connor@test.com',
          password: 'password123',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('sarah.connor@test.com');
      expect(res.body.user.role).toBe('user');
    });

    it('should reject registration with an existing email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Sarah Duplicate',
          email: 'sarah.connor@test.com',
          password: 'password123',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already exists');
    });

    it('should reject registration with invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Bad Email User',
          email: 'not-an-email',
          password: 'password123',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject registration with short password (< 6 chars)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Short Pass User',
          email: 'short@test.com',
          password: '123',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should successfully login an existing user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@warranty.com',
          password: 'user123',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('user@warranty.com');
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@warranty.com',
          password: 'wrongpassword',
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'ghost@warranty.com',
          password: 'password123',
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Protected Routes & JWT Token', () => {
    it('should reject access to protected route without token', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should allow access to profile with valid token', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@warranty.com', password: 'user123' });

      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${loginRes.body.token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('user@warranty.com');
    });

    it('should update password when valid currentPassword and newPassword are provided', async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Password Tester',
          email: 'pw.tester@test.com',
          password: 'oldpassword',
        });

      const updateRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${regRes.body.token}`)
        .send({
          name: 'Password Tester Updated',
          currentPassword: 'oldpassword',
          newPassword: 'newpassword123',
        });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.success).toBe(true);

      const loginNew = await request(app)
        .post('/api/auth/login')
        .send({ email: 'pw.tester@test.com', password: 'newpassword123' });

      expect(loginNew.statusCode).toBe(200);
      expect(loginNew.body.success).toBe(true);
    });
  });

  describe('POST /api/auth/firebase', () => {
    it('should reject request without idToken', async () => {
      const res = await request(app).post('/api/auth/firebase').send({});
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject malformed idToken', async () => {
      const res = await request(app)
        .post('/api/auth/firebase')
        .send({ idToken: 'not-a-jwt' });
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should authenticate and provision a user from a Firebase ID token', async () => {
      const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
      const payload = Buffer.from(
        JSON.stringify({
          email: 'firebase.user@test.com',
          name: 'Firebase User',
          sub: 'fb-uid-123',
        })
      ).toString('base64url');
      const mockToken = `${header}.${payload}.signature`;

      const res = await request(app)
        .post('/api/auth/firebase')
        .send({ idToken: mockToken });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('firebase.user@test.com');
      expect(res.body.user.authProvider).toBe('firebase');
    });
  });
});
