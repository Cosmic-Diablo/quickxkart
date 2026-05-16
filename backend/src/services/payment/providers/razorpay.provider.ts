import Razorpay from 'razorpay';
import crypto from 'crypto';
import { env } from '../../../config/env.js';
import { logger } from '../../../config/logger.js';
import type {
  PaymentProvider,
  CreateOrderParams,
  PaymentOrderResult,
  VerifyPaymentParams,
  PaymentVerificationResult,
  RefundParams,
  RefundResult,
} from '../../payment.service.js';

let instance: Razorpay | null = null;

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export const razorpayProvider: PaymentProvider = {
  name: 'razorpay',

  initialize() {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      logger.warn('razorpay_not_configured', {
        hint: 'Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable Razorpay payments',
      });
      return;
    }
    instance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
    logger.info('razorpay_initialized');
  },

  async createOrder(params: CreateOrderParams): Promise<PaymentOrderResult> {
    if (!instance) {
      throw new Error('Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
    }
    const order = await instance.orders.create({
      amount: params.amountPaise,
      currency: params.currency ?? 'INR',
      receipt: `qxk_order_${params.orderId}`,
      notes: params.notes,
    });
    return {
      providerOrderId: order.id,
      provider: 'razorpay',
      gatewayData: {
        key: env.RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: params.customer.name,
        email: params.customer.email,
        contact: params.customer.phone,
      },
    };
  },

  async verifyPayment(params: VerifyPaymentParams): Promise<PaymentVerificationResult> {
    if (!env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay secret not configured');
    }
    const body = `${params.providerOrderId}|${params.paymentId}`;
    const expectedSig = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    const verified = timingSafeStringEqual(expectedSig, params.signature);
    return {
      verified,
      status: verified ? 'captured' : 'failed',
      paymentRef: params.paymentId,
    };
  },

  async refund(params: RefundParams): Promise<RefundResult> {
    if (!instance) throw new Error('Razorpay not configured');
    const refund = await instance.payments.refund(params.paymentRef, {
      amount: params.amountPaise,
      notes: params.reason ? { reason: params.reason } : undefined,
    });
    return {
      refundId: refund.id,
      status:
        refund.status === 'processed'
          ? 'processed'
          : refund.status === 'failed'
            ? 'failed'
            : 'pending',
    };
  },

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      logger.error('razorpay_webhook_secret_missing');
      return false;
    }
    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');
    return timingSafeStringEqual(expected, signature);
  },
};
