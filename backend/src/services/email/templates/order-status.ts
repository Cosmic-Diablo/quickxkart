import { escapeHtml, layout } from './shared.js';

export interface OrderStatusData {
  name: string;
  orderId: number;
  status:
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'REFUNDED';
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  cancellationReason?: string | null;
}

const COPY: Record<OrderStatusData['status'], { subject: (id: number) => string; body: string }> = {
  CONFIRMED: {
    subject: (id) => `Order #${id} confirmed`,
    body: `<p>Your payment is confirmed and we're preparing your order.</p>`,
  },
  PROCESSING: {
    subject: (id) => `Order #${id} is being prepared`,
    body: `<p>We're packing your items now. You'll get another update once it ships.</p>`,
  },
  SHIPPED: {
    subject: (id) => `Order #${id} shipped`,
    body: `<p>Good news — your order is on the way!</p>`,
  },
  DELIVERED: {
    subject: (id) => `Order #${id} delivered`,
    body: `<p>Your order has been delivered. We'd love to hear what you think — leave a review when you're ready!</p>`,
  },
  CANCELLED: {
    subject: (id) => `Order #${id} cancelled`,
    body: `<p>Your order has been cancelled. Any payment will be refunded per our refund policy.</p>`,
  },
  REFUNDED: {
    subject: (id) => `Order #${id} refunded`,
    body: `<p>Your refund has been initiated. It may take 5–7 business days to reflect in your account.</p>`,
  },
};

export function orderStatusTemplate(data: OrderStatusData) {
  const safeName = escapeHtml(data.name);
  const copy = COPY[data.status];
  const subject = copy.subject(data.orderId);

  const trackingHtml =
    data.status === 'SHIPPED' && data.trackingNumber
      ? `<p><strong>Tracking number:</strong> ${escapeHtml(data.trackingNumber)}${
          data.trackingUrl
            ? ` &nbsp;|&nbsp; <a href="${escapeHtml(data.trackingUrl)}" style="color:#1a73e8;">Track parcel</a>`
            : ''
        }</p>`
      : '';
  const reasonHtml =
    data.status === 'CANCELLED' && data.cancellationReason
      ? `<p><strong>Reason:</strong> ${escapeHtml(data.cancellationReason)}</p>`
      : '';

  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>${copy.body}${trackingHtml}${reasonHtml}<p>Order ID: <strong>#${data.orderId}</strong></p>`,
  );
  const text = `Hi ${data.name},\n\n${subject}\n${
    data.trackingNumber ? `Tracking: ${data.trackingNumber}\n` : ''
  }${data.cancellationReason ? `Reason: ${data.cancellationReason}\n` : ''}Order ID: #${data.orderId}`;
  return { subject, html, text };
}
