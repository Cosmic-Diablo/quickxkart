import { Router } from 'express';
import multer from 'multer';
import * as mediaController from './media.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';

const router = Router();

// Multer config — memory storage, 5MB limit, image types only
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and AVIF images are allowed'));
    }
  },
});

router.post(
  '/upload',
  requireAuth,
  roleGuard('ADMIN'),
  upload.single('image'),
  mediaController.upload,
);

router.delete(
  '/:cloudinaryId',
  requireAuth,
  roleGuard('ADMIN'),
  mediaController.remove,
);

export { router as mediaRoutes };
