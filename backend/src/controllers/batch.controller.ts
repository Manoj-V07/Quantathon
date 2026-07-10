import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { Batch } from '../models/batch.model';
import { generateDilithiumKeyPair } from '../services/pqc.service';
import { blockchainService } from '../services/blockchain.service';

export const createBatch = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { batchId, name, description } = req.body;
    if (!batchId || !name) {
      return res.status(400).json({ error: 'batchId and name are required' });
    }

    const existingBatch = await Batch.findOne({ batchId });
    if (existingBatch) {
      return res.status(400).json({ error: 'Batch ID already exists' });
    }

    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { publicKeyHex, privateKeyHex } = generateDilithiumKeyPair();

    const batch = new Batch({
      batchId,
      name,
      description,
      manufacturer: req.user.id,
      publicKeyHex,
    });

    await batch.save();

    // Register on-chain
    try {
      await blockchainService.registerBatch(batchId, name, publicKeyHex);
    } catch (bcError: any) {
      console.error('Failed to register batch on blockchain:', bcError);
      return res.status(500).json({ error: `Blockchain registration failed: ${bcError.message}` });
    }

    return res.status(201).json({
      message: 'Batch created successfully',
      batch: {
        id: batch._id,
        batchId: batch.batchId,
        name: batch.name,
        description: batch.description,
        manufacturer: batch.manufacturer,
        publicKeyHex: batch.publicKeyHex,
        privateKeyHex, // Provided in Phase 1 response for verification/testing
      },
    });
  } catch (error: any) {
    console.error('Error creating batch:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const getBatch = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { batchId } = req.params;
    const batch = await Batch.findOne({ batchId }).populate('manufacturer', 'name email');
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    return res.json(batch);
  } catch (error: any) {
    console.error('Error fetching batch:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const listBatches = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const batches = await Batch.find().populate('manufacturer', 'name email');
    return res.json(batches);
  } catch (error: any) {
    console.error('Error listing batches:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
};
