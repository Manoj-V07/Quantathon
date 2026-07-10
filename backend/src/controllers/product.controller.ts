import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { DigitalTwin } from '../models/digitalTwin.model';
import { Batch } from '../models/batch.model';
import { User } from '../models/user.model';
import { generateDilithiumKeyPair, encryptPrivateKey, signMessage } from '../services/pqc.service';
import { blockchainService } from '../services/blockchain.service';
import { ethers } from 'ethers';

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

    // Register on blockchain (Phase 2)
    try {
      await blockchainService.registerProduct(productId, batch.batchId, publicKeyHex, identitySignature);
    } catch (bcError: any) {
      console.error('Failed to register product on blockchain:', bcError);
      return res.status(500).json({ error: `Blockchain registration failed: ${bcError.message}` });
    }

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

export const transferCustody = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const productId = req.params.productId as string;
    const { newOwnerUsername, status } = req.body;

    if (!productId || !newOwnerUsername || !status) {
      return res.status(400).json({ error: 'productId, newOwnerUsername and status are required' });
    }

    const product = await DigitalTwin.findOne({ productId });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (product.currentOwner.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only the current owner can transfer custody of this product' });
    }

    const newOwner = await User.findOne({ username: newOwnerUsername });
    if (!newOwner) {
      return res.status(404).json({ error: 'New owner user not found' });
    }

    const allowedStatuses = ['in_transit', 'delivered', 'flagged'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}` });
    }

    // Resolve deterministic Ethereum address for the new owner
    const hash = ethers.keccak256(ethers.toUtf8Bytes(newOwner._id.toString()));
    const newOwnerAddress = ethers.getAddress(hash.substring(0, 42));

    // Register custody transfer on blockchain
    try {
      await blockchainService.transferCustody(productId, newOwnerAddress, status);
    } catch (bcError: any) {
      console.error('Failed to transfer custody on blockchain:', bcError);
      return res.status(500).json({ error: `Blockchain custody transfer failed: ${bcError.message}` });
    }

    product.currentOwner = newOwner._id as any;
    product.status = status as any;
    await product.save();

    return res.status(200).json({
      message: 'Product custody transferred successfully',
      productId: product.productId,
      newOwner: {
        id: newOwner._id,
        username: newOwner.username,
        name: newOwner.name,
        role: newOwner.role,
        ethereumAddress: newOwnerAddress,
      },
      status: product.status,
    });
  } catch (error: any) {
    console.error('Error transferring custody:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};
