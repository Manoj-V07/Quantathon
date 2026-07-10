import { Router } from 'express';
import { createBatch, getBatch, listBatches } from '../controllers/batch.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticateJWT, requireRole(['manufacturer']), createBatch);
router.get('/:batchId', authenticateJWT, getBatch);
router.get('/', authenticateJWT, listBatches);

export default router;
