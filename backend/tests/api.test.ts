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
  let createdBatchId: string;
  let createdProductId: string;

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

    // Generate unique IDs for each test run to avoid blockchain state conflicts
    const suffix = Math.floor(Math.random() * 1000000).toString();
    createdBatchId = `batch_2026_test_${suffix}`;
    createdProductId = `prod_twin_test_001_${suffix}`;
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
      const uniqueProdId = `prod_twin_test_002_${Math.floor(Math.random() * 1000000).toString()}`;
      const postRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${manufacturerToken}`)
        .send({
          productId: uniqueProdId,
          batchId: createdBatchId,
        });
      expect(postRes.status).toBe(201);

      const res = await request(app)
        .get(`/api/products/${uniqueProdId}`);

      expect(res.status).toBe(200);
      expect(res.body.productId).toBe(uniqueProdId);
      expect(res.body.publicKeyHex).toBeDefined();
      
      expect(res.body.privateKeyHex).toBeUndefined();
      expect(res.body.encryptedPrivateKey).toBeUndefined();
    });
  });

  describe('Custody Transfer API (Phase 2)', () => {
    let manToken: string;
    let retToken: string;
    let conToken: string;
    let prodId: string;
    let batId: string;

    beforeEach(async () => {
      // Generate unique IDs for each test run to avoid blockchain state conflicts
      const suffix = Math.floor(Math.random() * 1000000).toString();
      prodId = `prod_twin_blockchain_001_${suffix}`;
      batId = `batch_2026_blockchain_01_${suffix}`;
      // Register users: manufacturer, retailer, consumer
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'man_bc',
          password: 'password123',
          role: 'manufacturer',
          name: 'Quantum Corp',
          email: 'manufacturer@quantum.corp',
        });
      
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'ret_bc',
          password: 'password123',
          role: 'retailer',
          name: 'Super Retailer',
          email: 'retailer@super.retail',
        });

      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'con_bc',
          password: 'password123',
          role: 'consumer',
          name: 'Consumer Bob',
          email: 'consumer@bob.com',
        });

      // Login to get tokens
      manToken = (await request(app)
        .post('/api/auth/login')
        .send({ username: 'man_bc', password: 'password123' })).body.token;

      retToken = (await request(app)
        .post('/api/auth/login')
        .send({ username: 'ret_bc', password: 'password123' })).body.token;

      conToken = (await request(app)
        .post('/api/auth/login')
        .send({ username: 'con_bc', password: 'password123' })).body.token;

      // Create a batch
      await request(app)
        .post('/api/batches')
        .set('Authorization', `Bearer ${manToken}`)
        .send({
          batchId: batId,
          name: 'Blockchain Batch',
        });

      // Create a product
      await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${manToken}`)
        .send({
          productId: prodId,
          batchId: batId,
        });
    });

    test('should transfer custody from manufacturer to retailer successfully', async () => {
      const res = await request(app)
        .post(`/api/products/${prodId}/transfer-custody`)
        .set('Authorization', `Bearer ${manToken}`)
        .send({
          newOwnerUsername: 'ret_bc',
          status: 'in_transit',
        });

      expect(res.status).toBe(200);
      expect(res.body.productId).toBe(prodId);
      expect(res.body.status).toBe('in_transit');
      expect(res.body.newOwner.username).toBe('ret_bc');
      expect(res.body.newOwner.ethereumAddress).toBeDefined();

      // Check on-chain ownership
      const { blockchainService } = require('../src/services/blockchain.service');
      const onChainProduct = await blockchainService.getProduct(prodId);
      expect(onChainProduct.currentOwner.toLowerCase()).toBe(res.body.newOwner.ethereumAddress.toLowerCase());
      expect(onChainProduct.status).toBe('in_transit');
    });

    test('should fail to transfer custody if sender is not the current owner', async () => {
      // Retailer tries to transfer custody before owning it
      const res = await request(app)
        .post(`/api/products/${prodId}/transfer-custody`)
        .set('Authorization', `Bearer ${retToken}`)
        .send({
          newOwnerUsername: 'con_bc',
          status: 'delivered',
        });

      expect(res.status).toBe(403);
    });

    test('should allow transferring custody multiple times in sequence (manufacturer -> retailer -> consumer)', async () => {
      // 1. Manufacturer -> Retailer (in_transit)
      const res1 = await request(app)
        .post(`/api/products/${prodId}/transfer-custody`)
        .set('Authorization', `Bearer ${manToken}`)
        .send({
          newOwnerUsername: 'ret_bc',
          status: 'in_transit',
        });
      expect(res1.status).toBe(200);

      // 2. Retailer -> Consumer (delivered)
      const res2 = await request(app)
        .post(`/api/products/${prodId}/transfer-custody`)
        .set('Authorization', `Bearer ${retToken}`)
        .send({
          newOwnerUsername: 'con_bc',
          status: 'delivered',
        });
      expect(res2.status).toBe(200);
      expect(res2.body.status).toBe('delivered');
      expect(res2.body.newOwner.username).toBe('con_bc');

      // Check on-chain
      const { blockchainService } = require('../src/services/blockchain.service');
      const onChainProduct = await blockchainService.getProduct(prodId);
      expect(onChainProduct.currentOwner.toLowerCase()).toBe(res2.body.newOwner.ethereumAddress.toLowerCase());
      expect(onChainProduct.status).toBe('delivered');
    });
  });
});
