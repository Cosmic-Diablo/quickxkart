import { Router } from 'express';
import * as variantController from './variant.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';

const router = Router();

// All variant routes are admin-only
router.post('/', requireAuth, roleGuard('ADMIN'), variantController.create);
router.patch('/:id', requireAuth, roleGuard('ADMIN'), variantController.update);
router.patch('/:id/stock', requireAuth, roleGuard('ADMIN'), variantController.adjustStock);
router.delete('/:id', requireAuth, roleGuard('ADMIN'), variantController.remove);

export { router as variantRoutes };
