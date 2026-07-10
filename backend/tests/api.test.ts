import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/index';
import { User } from '../src/models/user.model';
import { Batch } from '../src/models/batch.model';
import { DigitalTwin } from '../src/models/digitalTwin.model';
import { verifySignature } from '../src/services/pqc.service';

const MONGO_URI = 'mongodb://127.0.0.1:27017/realorfake_test';

describe('Real or Fake API Integration Tests (Phase 1)', () => {
  let manufacturerToken: string;
  let retailerToken: string;
  let manufacturerId: string;
  let createdBatchId = 'batch_2026_test';
  let createdProductId = 'prod_twin_test_001';

  beforeAll(async () => {
    try {
      await mongoose.connect(MONGO_URI);
    } catch (err) {
      console.warn('CRITICAL: Failed to connect to MongoDB at', MONGO_URI);
      console.warn('Ensure MongoDB is installed and running on default port 27017.');
      throw err;
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Batch.deleteMany({});
    await DigitalTwin.deleteMany({});
  });

  describe('Authentication API', () => {
    test('should register a new manufacturer user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'man_test',
          password: 'password123',
          role: 'manufacturer',
          name: 'Quantum Corp',
          email: 'manufacturer@quantum.corp',
        });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.role).toBe('manufacturer');
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    test('should login successfully and return a JWT', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'man_test',
          password: 'password123',
          role: 'manufacturer',
          name: 'Quantum Corp',
          email: 'manufacturer@quantum.corp',
        });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'man_test',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      manufacturerToken = res.body.token;
      manufacturerId = res.body.user.id;
    });
  });

  describe('Batch API', () => {
    beforeEach(async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'man_test',
          password: 'password123',
          role: 'manufacturer',
          name: 'Quantum Corp',
          email: 'manufacturer@quantum.corp',
        });
      manufacturerId = regRes.body.user.id;

      const logRes = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'man_test',
          password: 'password123',
        });
      manufacturerToken = logRes.body.token;

      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'ret_test',
          password: 'password123',
          role: 'retailer',
          name: 'Super Retailer',
          email: 'retailer@super.retail',
        });
      const retLogRes = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'ret_test',
          password: 'password123',
        });
      retailerToken = retLogRes.body.token;
    });

    test('should allow manufacturer to create a batch and generate PQC keys', async () => {
      const res = await request(app)
        .post('/api/batches')
        .set('Authorization', `Bearer ${manufacturerToken}`)
        .send({
          batchId: createdBatchId,
          name: 'Alpha Batch 2026',
          description: 'First quantum signature batch',
        });

      expect(res.status).toBe(201);
      expect(res.body.batch).toBeDefined();
      expect(res.body.batch.batchId).toBe(createdBatchId);
      expect(res.body.batch.publicKeyHex).toBeDefined();
      expect(res.body.batch.publicKeyHex.length).toBeGreaterThan(0);
      expect(res.body.batch.privateKeyHex).toBeDefined();
    });

    test('should block retailer from creating a batch', async () => {
      const res = await request(app)
        .post('/api/batches')
        .set('Authorization', `Bearer ${retailerToken}`)
        .send({
          batchId: 'unauthorized_batch',
          name: 'Retailer Batch',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('Product (Digital Twin) API', () => {
    beforeEach(async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'man_test2',
          password: 'password123',
          role: 'manufacturer',
          name: 'Quantum Corp 2',
          email: 'manufacturer2@quantum.corp',
        });
      manufacturerToken = (await request(app)
        .post('/api/auth/login')
        .send({
          username: 'man_test2',
          password: 'password123',
        })).body.token;

      await request(app)
        .post('/api/batches')
        .set('Authorization', `Bearer ${manufacturerToken}`)
        .send({
          batchId: createdBatchId,
          name: 'Alpha Batch 2026',
        });
    });

    test('should allow manufacturer to register product and return signing details', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${manufacturerToken}`)
        .send({
          productId: createdProductId,
          batchId: createdBatchId,
          metadata: {
            origin: 'Hamburg, Germany',
            esgRating: 'A+',
          },
        });

      expect(res.status).toBe(201);
      expect(res.body.product).toBeDefined();
      expect(res.body.product.productId).toBe(createdProductId);
      expect(res.body.product.publicKeyHex).toBeDefined();
      expect(res.body.product.identitySignature).toBeDefined();
      
      const verified = verifySignature(
        res.body.product.publicKeyHex,
        createdProductId,
        res.body.product.identitySignature
      );
      expect(verified).toBe(true);
    });

    test('should allow anyone to retrieve public Digital Twin details without exposing private keys', async () => {
      await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${manufacturerToken}`)
        .send({
          productId: createdProductId,
          batchId: createdBatchId,
        });

      const res = await request(app)
        .get(`/api/products/${createdProductId}`);

      expect(res.status).toBe(200);
      expect(res.body.productId).toBe(createdProductId);
      expect(res.body.publicKeyHex).toBeDefined();
      
      expect(res.body.privateKeyHex).toBeUndefined();
      expect(res.body.encryptedPrivateKey).toBeUndefined();
    });
  });
});
