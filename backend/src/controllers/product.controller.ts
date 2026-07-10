import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { DigitalTwin } from '../models/digitalTwin.model';
import { Batch } from '../models/batch.model';
import { generateDilithiumKeyPair, encryptPrivateKey, signMessage } from '../services/pqc.service';

export const registerProduct = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { productId, batchId, metadata } = req.body;
    if (!productId || !batchId) {
      return res.status(400).json({ error: 'productId and batchId are required' });
    }

    if (!productId.startsWith('prod_')) {
      return res.status(400).json({ error: "productId must start with 'prod_'" });
    }

    const existingProduct = await DigitalTwin.findOne({ productId });
    if (existingProduct) {
      return res.status(400).json({ error: 'Product already registered' });
    }

    const batch = await Batch.findOne({ batchId });
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { publicKeyHex, privateKeyHex } = generateDilithiumKeyPair();

    const vaultSecret = process.env.VAULT_SECRET || 'fallback-hsm-vault-secret';
    const encryptedKey = encryptPrivateKey(privateKeyHex, vaultSecret);

    const identitySignature = signMessage(privateKeyHex, productId);

    const product = new DigitalTwin({
      productId,
      batch: batch._id,
      manufacturer: req.user.id,
      status: 'registered',
      currentOwner: req.user.id,
      publicKeyHex,
      encryptedPrivateKey: {
        ivHex: encryptedKey.ivHex,
        encryptedDataHex: encryptedKey.encryptedDataHex,
        authTagHex: encryptedKey.authTagHex,
      },
      metadata: metadata || {},
    });

    await product.save();

    return res.status(201).json({
      message: 'Product Digital Twin registered successfully',
      product: {
        id: product._id,
        productId: product.productId,
        batch: batch.batchId,
        status: product.status,
        currentOwner: product.currentOwner,
        publicKeyHex: product.publicKeyHex,
        metadata: product.metadata,
        identitySignature,
        privateKeyHex,
      },
    });
  } catch (error: any) {
    console.error('Error registering product:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const getProduct = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const product = await DigitalTwin.findOne({ productId })
      .populate('batch', 'batchId name publicKeyHex')
      .populate('manufacturer', 'name email');

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json({
      productId: product.productId,
      batch: product.batch,
      manufacturer: product.manufacturer,
      status: product.status,
      publicKeyHex: product.publicKeyHex,
      metadata: product.metadata,
      createdAt: product.createdAt,
    });
  } catch (error: any) {
    console.error('Error fetching product:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const listProducts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { batchId, status } = req.query;
    const filter: any = {};

    if (batchId) {
      const batchObj = await Batch.findOne({ batchId: batchId as string });
      if (batchObj) {
        filter.batch = batchObj._id;
      } else {
        return res.status(404).json({ error: 'Filter Batch not found' });
      }
    }

    if (status) {
      filter.status = status as string;
    }

    const products = await DigitalTwin.find(filter)
      .populate('batch', 'batchId name')
      .populate('manufacturer', 'name email')
      .populate('currentOwner', 'name role');

    return res.json(products);
  } catch (error: any) {
    console.error('Error listing products:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};
