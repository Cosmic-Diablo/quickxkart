/**
 * Payment provider bootstrap. Imported once from app.ts to register
 * available payment providers with the abstraction layer.
 */

import { registerProvider } from '../payment.service.js';
import { razorpayProvider } from './providers/razorpay.provider.js';

let bootstrapped = false;

export function bootstrapPaymentProviders(): void {
  if (bootstrapped) return;
  registerProvider(razorpayProvider);
  bootstrapped = true;
}
