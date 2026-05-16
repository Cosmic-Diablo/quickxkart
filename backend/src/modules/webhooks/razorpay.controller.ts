import type { Request, Response } from 'express';
import crypto from 'crypto';
import { logger } from '../../config/logger.js';
import { getProvider } from '../../services/payment.service.js';
import { processWebhookEvent } from '../payments/payment.service.js';

/**
 * Razorpay webhook handler.
 *
 * IMPORTANT: this route is mounted with `express.raw({ type: 'application/json' })`
 * BEFORE the global json body parser. `req.body` here is a Buffer.
 *
 * Always returns 200 fast — Razorpay retries non-200 responses, so we acknowledge
 * receipt and process the event idempotently. Duplicate events are deduped via
 * the unique constraint on Payment.webhookEventId.
 */
export async function handleRazorpayWebhook(req: Request, res: Response): Promise<void> {
  const signature = req.header('x-razorpay-signature');
  const rawBody = req.body instanceof Buffer ? req.body.toString('utf8') : '';

  if (!signature || !rawBody) {
    logger.warn('razorpay_webhook_missing_signature_or_body');
    res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Missing signature' } });
    return;
  }

  const provider = getProvider('razorpay');
  const valid = provider.verifyWebhookSignature(rawBody, signature);
  if (!valid) {
    logger.warn('razorpay_webhook_invalid_signature');
    res
      .status(400)
      .json({ success: false, error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } });
    return;
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    res.status(400).json({ success: false, error: { code: 'BAD_JSON', message: 'Invalid JSON' } });
    return;
  }

  // Stable event ID for idempotency. Razorpay sends `id` per event in newer
  // versions but to be safe we hash the body if missing.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const eventId: string =
    (event as any)?.id ??
    crypto.createHash('sha256').update(rawBody).digest('hex');

  // Acknowledge fast, then process. We still await to surface errors in logs,
  // but the webhook payload is small and fast to handle.
  try {
    await processWebhookEvent(eventId, event);
    res.status(200).json({ success: true });
  } catch (err) {
    logger.error('razorpay_webhook_processing_failed', {
      eventId,
      error: err instanceof Error ? err.message : String(err),
    });
    // Still 200 — we've recorded what we can. Returning 500 causes Razorpay to
    // retry, which would re-trigger our (already idempotent) handler.
    res.status(200).json({ success: true });
  }
}
