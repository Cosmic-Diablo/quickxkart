import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { getProvider } from '../../services/payment.service.js';
import { emailService } from '../../services/email/email.service.js';

/**
 * Create a payment-provider order for a pending Order in our system.
 *
 * Re-fetches the Order from the database to derive the amount — never trusts a
 * client-supplied amount. Refuses if the Order is not PENDING/PaymentStatus
 * PENDING (already paid, cancelled, etc).
 */
export async function createPaymentForOrder(orderId: number, userId: number) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { user: true },
  });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');

  if (order.paymentStatus !== 'PENDING') {
    throw new AppError(409, 'CONFLICT', `Order payment status is ${order.paymentStatus}`);
  }
  if (order.status !== 'PENDING') {
    throw new AppError(409, 'CONFLICT', `Order status is ${order.status}`);
  }

  const provider = getProvider(env.PAYMENT_PROVIDER === 'cod' ? 'razorpay' : env.PAYMENT_PROVIDER);

  const result = await provider.createOrder({
    orderId: order.id,
    amountPaise: order.total,
    customer: {
      name: order.user.name,
      email: order.user.email,
      phone: order.user.phone ?? undefined,
    },
    notes: { internalOrderId: String(order.id) },
  });

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: {
        razorpayOrderId: result.providerOrderId,
        paymentProvider: 'RAZORPAY',
      },
    }),
    prisma.payment.create({
      data: {
        orderId: order.id,
        provider: 'RAZORPAY',
        providerOrderId: result.providerOrderId,
        amountPaise: order.total,
        status: 'PENDING',
      },
    }),
  ]);

  return {
    orderId: order.id,
    amountPaise: order.total,
    providerOrderId: result.providerOrderId,
    gatewayData: result.gatewayData,
  };
}

/**
 * Verify a Razorpay payment signature, mark Order paid, and confirm the order.
 * Idempotent — safe to call multiple times for the same payment.
 */
export async function verifyAndCapture(params: {
  orderId: number;
  userId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const order = await prisma.order.findFirst({
    where: { id: params.orderId, userId: params.userId },
    include: { user: true },
  });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');

  if (order.razorpayOrderId !== params.razorpayOrderId) {
    throw new AppError(400, 'INVALID_PAYMENT', 'Razorpay order ID mismatch');
  }

  // Idempotency: already captured
  if (order.paymentStatus === 'PAID') {
    return { orderId: order.id, status: 'already_paid' };
  }

  const provider = getProvider('razorpay');
  const verification = await provider.verifyPayment({
    providerOrderId: params.razorpayOrderId,
    paymentId: params.razorpayPaymentId,
    signature: params.razorpaySignature,
  });

  if (!verification.verified) {
    await prisma.payment.updateMany({
      where: { orderId: order.id, providerOrderId: params.razorpayOrderId },
      data: {
        status: 'FAILED',
        providerPaymentId: params.razorpayPaymentId,
        signature: params.razorpaySignature,
      },
    });
    throw new AppError(400, 'INVALID_SIGNATURE', 'Payment signature verification failed');
  }

  // Mark paid + advance to CONFIRMED in a single transaction.
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'PAID',
        paymentRef: params.razorpayPaymentId,
        razorpayPaymentId: params.razorpayPaymentId,
        razorpaySignature: params.razorpaySignature,
        status: 'CONFIRMED',
      },
    });
    await tx.payment.updateMany({
      where: { orderId: order.id, providerOrderId: params.razorpayOrderId },
      data: {
        status: 'PAID',
        providerPaymentId: params.razorpayPaymentId,
        signature: params.razorpaySignature,
      },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: 'PENDING',
        toStatus: 'CONFIRMED',
        notes: 'Payment verified via Razorpay',
      },
    });
  });

  // Fire-and-forget confirmation email
  emailService.sendOrderPlaced(order.user.email, {
    name: order.user.name,
    orderId: order.id,
    totalPaise: order.total,
    itemCount: await prisma.orderItem.count({ where: { orderId: order.id } }),
  });

  return { orderId: order.id, status: 'paid' };
}

/**
 * Get payment status for an order owned by the user.
 */
export async function getPaymentStatus(orderId: number, userId: number) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true,
      paymentStatus: true,
      status: true,
      total: true,
      paymentProvider: true,
      razorpayOrderId: true,
      razorpayPaymentId: true,
    },
  });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');
  return order;
}

/**
 * Webhook idempotent processor — invoked from the raw-body webhook route after
 * signature verification. Uses Payment.webhookEventId unique constraint to
 * dedupe Razorpay retries.
 */
export async function processWebhookEvent(eventId: string, event: unknown): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const payload = event as any;
  const eventType: string = payload?.event ?? '';
  const paymentEntity = payload?.payload?.payment?.entity;
  const orderEntity = payload?.payload?.order?.entity;

  if (!paymentEntity && !orderEntity) {
    logger.warn('razorpay_webhook_unknown_shape', { eventType });
    return;
  }

  const providerOrderId: string | undefined =
    paymentEntity?.order_id ?? orderEntity?.id ?? undefined;
  if (!providerOrderId) {
    logger.warn('razorpay_webhook_missing_order_id', { eventType });
    return;
  }

  const order = await prisma.order.findUnique({ where: { razorpayOrderId: providerOrderId } });
  if (!order) {
    logger.warn('razorpay_webhook_order_not_found', { providerOrderId, eventType });
    return;
  }

  try {
    if (eventType === 'payment.captured' && paymentEntity) {
      await prisma.$transaction(async (tx) => {
        // Idempotency record — unique constraint on webhookEventId catches retries
        await tx.payment.upsert({
          where: { webhookEventId: eventId },
          create: {
            orderId: order.id,
            provider: 'RAZORPAY',
            providerOrderId,
            providerPaymentId: paymentEntity.id,
            signature: null,
            amountPaise: paymentEntity.amount,
            status: 'PAID',
            webhookEventId: eventId,
            rawPayload: payload as object,
          },
          update: {},
        });
        if (order.paymentStatus !== 'PAID') {
          await tx.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: 'PAID',
              paymentRef: paymentEntity.id,
              razorpayPaymentId: paymentEntity.id,
              status: order.status === 'PENDING' ? 'CONFIRMED' : order.status,
            },
          });
          if (order.status === 'PENDING') {
            await tx.orderStatusHistory.create({
              data: {
                orderId: order.id,
                fromStatus: 'PENDING',
                toStatus: 'CONFIRMED',
                notes: 'Confirmed via Razorpay webhook',
              },
            });
          }
        }
      });
    } else if (eventType === 'payment.failed' && paymentEntity) {
      await prisma.payment.upsert({
        where: { webhookEventId: eventId },
        create: {
          orderId: order.id,
          provider: 'RAZORPAY',
          providerOrderId,
          providerPaymentId: paymentEntity.id,
          amountPaise: paymentEntity.amount,
          status: 'FAILED',
          webhookEventId: eventId,
          rawPayload: payload as object,
        },
        update: {},
      });
    } else {
      logger.info('razorpay_webhook_ignored', { eventType });
    }
  } catch (err) {
    // Unique constraint on webhookEventId means duplicate events are silently ignored
    logger.info('razorpay_webhook_dedupe_or_error', {
      eventId,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
