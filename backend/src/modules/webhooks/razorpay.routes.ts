import { Router } from 'express';
import { handleRazorpayWebhook } from './razorpay.controller.js';

const router = Router();

router.post('/razorpay', handleRazorpayWebhook);

export { router as webhookRoutes };
