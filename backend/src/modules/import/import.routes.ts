import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { importUpload } from '../../config/multer.js';
import * as importController from './import.controller.js';

const router = Router();

router.use(requireAuth, roleGuard('ADMIN'));

router.post('/products', importUpload.single('file'), importController.uploadProducts);
router.get('/jobs', importController.listJobs);
router.get('/jobs/:id', importController.getJob);
router.get('/template', importController.downloadTemplate);

export { router as importRoutes };
