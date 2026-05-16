import { Router } from 'express';
import * as userController from './user.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import {
  updateProfileSchema,
  createAddressSchema,
  updateAddressSchema,
  addressIdParamSchema,
} from './user.schema.js';

const router = Router();

// All user routes require authentication
router.use(requireAuth);

router.get('/me', userController.getProfile);
router.patch('/me', validate({ body: updateProfileSchema }), userController.updateProfile);
router.delete('/me', userController.softDeleteAccount);
router.get('/me/export', userController.exportMyData);

// Address sub-routes
router.get('/me/addresses', userController.listAddresses);
router.post(
  '/me/addresses',
  validate({ body: createAddressSchema }),
  userController.createAddress,
);
router.patch(
  '/me/addresses/:id',
  validate({ params: addressIdParamSchema, body: updateAddressSchema }),
  userController.updateAddress,
);
router.delete(
  '/me/addresses/:id',
  validate({ params: addressIdParamSchema }),
  userController.deleteAddress,
);

export { router as userRoutes };
