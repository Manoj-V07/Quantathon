import { Router } from 'express';
import { registerProduct, getProduct, listProducts } from '../controllers/product.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticateJWT, requireRole(['manufacturer']), registerProduct);
router.get('/:productId', getProduct);
router.get('/', authenticateJWT, listProducts);

export default router;
