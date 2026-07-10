import { Router } from 'express';
import { registerProduct, getProduct, listProducts, transferCustody } from '../controllers/product.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticateJWT, requireRole(['manufacturer']), registerProduct);
router.get('/:productId', getProduct);
router.get('/', authenticateJWT, listProducts);
router.post('/:productId/transfer-custody', authenticateJWT, transferCustody);

export default router;
