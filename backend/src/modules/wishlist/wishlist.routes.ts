import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as wishlistController from './wishlist.controller.js';
import { toggleWishlistSchema, moveToCartSchema } from './wishlist.schema.js';

const router = Router();
router.use(requireAuth);

router.get('/', wishlistController.list);
router.post('/', validate({ body: toggleWishlistSchema }), wishlistController.toggle);
router.delete('/:productId', wishlistController.remove);
router.post('/move-to-cart', validate({ body: moveToCartSchema }), wishlistController.moveToCart);

export { router as wishlistRoutes };
