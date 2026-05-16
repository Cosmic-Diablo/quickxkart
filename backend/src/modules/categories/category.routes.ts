import { Router } from 'express';
import * as categoryController from './category.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';

const router = Router();

// Public
router.get('/', categoryController.getTree);
router.get('/:slug', categoryController.getBySlug);

// Admin
router.post('/', requireAuth, roleGuard('ADMIN'), categoryController.create);
router.patch('/:id', requireAuth, roleGuard('ADMIN'), categoryController.update);
router.delete('/:id', requireAuth, roleGuard('ADMIN'), categoryController.remove);

export { router as categoryRoutes };
