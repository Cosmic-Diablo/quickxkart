/**
 * Payment Gateway Abstraction Layer
 *
 * Provider interface pattern so Razorpay, PhonePe, Paytm, PayU, and others
 * can be plugged in without changing business logic.
 *
 * Each provider implements the PaymentProvider interface.
 * The PaymentService routes calls to the configured provider.
 */

// ── Types ───────────────────────────────────────────────────────────────────

export type PaymentProviderName =
  | 'razorpay'
  | 'phonepe'
  | 'paytm'
  | 'payu'
  | 'stripe';

export interface CreateOrderParams {
  /** Order ID from our system */
  orderId: number;
  /** Total amount in paise (₹ × 100) */
  amountPaise: number;
  /** Currency code (default: INR) */
  currency?: string;
  /** Customer details */
  customer: {
    name: string;
    email: string;
    phone?: string;
  };
  /** Optional notes/metadata */
  notes?: Record<string, string>;
}

export interface PaymentOrderResult {
  /** Provider-specific order/transaction ID */
  providerOrderId: string;
  /** Provider name for reference */
  provider: PaymentProviderName;
  /** Any additional data needed by frontend to complete payment */
  gatewayData: Record<string, unknown>;
}

export interface VerifyPaymentParams {
  /** Provider-specific order ID */
  providerOrderId: string;
  /** Provider-specific payment ID */
  paymentId: string;
  /** Provider-specific signature for verification */
  signature: string;
}

export interface PaymentVerificationResult {
  /** Whether the payment signature is valid */
  verified: boolean;
  /** Payment status from provider */
  status: 'captured' | 'failed' | 'pending';
  /** Provider's payment reference */
  paymentRef: string;
}

export interface RefundParams {
  /** Provider payment reference */
  paymentRef: string;
  /** Amount to refund in paise */
  amountPaise: number;
  /** Reason for refund */
  reason?: string;
}

export interface RefundResult {
  /** Provider's refund ID */
  refundId: string;
  /** Refund status */
  status: 'processed' | 'pending' | 'failed';
}

// ── Provider Interface ──────────────────────────────────────────────────────

/**
 * Every payment gateway provider must implement this interface.
 * To add a new provider:
 * 1. Create a file: src/services/payment/providers/<name>.provider.ts
 * 2. Implement the PaymentProvider interface
 * 3. Register it in the providers map below
 */
export interface PaymentProvider {
  readonly name: PaymentProviderName;

  /** Initialize the provider with its SDK/credentials */
  initialize(): void;

  /** Create a payment order with the provider */
  createOrder(params: CreateOrderParams): Promise<PaymentOrderResult>;

  /** Verify a payment after the user completes it */
  verifyPayment(params: VerifyPaymentParams): Promise<PaymentVerificationResult>;

  /** Process a refund */
  refund(params: RefundParams): Promise<RefundResult>;

  /** Verify webhook signature from the provider */
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}

// ── Provider Registry ───────────────────────────────────────────────────────

const providers = new Map<PaymentProviderName, PaymentProvider>();

/**
 * Register a payment provider.
 * Call this from each provider's module on initialization.
 */
export function registerProvider(provider: PaymentProvider): void {
  provider.initialize();
  providers.set(provider.name, provider);
}

/**
 * Get a registered provider by name.
 * Throws if the provider hasn't been registered.
 */
export function getProvider(name: PaymentProviderName): PaymentProvider {
  const provider = providers.get(name);
  if (!provider) {
    throw new Error(
      `Payment provider "${name}" is not registered. ` +
      `Available providers: ${[...providers.keys()].join(', ') || 'none'}`,
    );
  }
  return provider;
}

/**
 * List all registered provider names.
 */
export function listProviders(): PaymentProviderName[] {
  return [...providers.keys()];
}

// ── Example Provider Stub (Razorpay) ────────────────────────────────────────
//
// To implement Razorpay, create:
//   src/services/payment/providers/razorpay.provider.ts
//
// ```typescript
// import Razorpay from 'razorpay';
// import crypto from 'crypto';
// import { PaymentProvider, registerProvider, ... } from '../payment.service.js';
//
// const razorpayProvider: PaymentProvider = {
//   name: 'razorpay',
//   initialize() {
//     this.instance = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID!,
//       key_secret: process.env.RAZORPAY_KEY_SECRET!,
//     });
//   },
//   async createOrder(params) {
//     const order = await this.instance.orders.create({
//       amount: params.amountPaise,
//       currency: params.currency || 'INR',
//       notes: params.notes,
//     });
//     return { providerOrderId: order.id, provider: 'razorpay', gatewayData: { key: process.env.RAZORPAY_KEY_ID } };
//   },
//   async verifyPayment(params) {
//     const body = params.providerOrderId + '|' + params.paymentId;
//     const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
//       .update(body).digest('hex');
//     const verified = expectedSig === params.signature;
//     return { verified, status: verified ? 'captured' : 'failed', paymentRef: params.paymentId };
//   },
//   async refund(params) { ... },
//   verifyWebhookSignature(rawBody, signature) { ... },
// };
//
// registerProvider(razorpayProvider);
// ```
