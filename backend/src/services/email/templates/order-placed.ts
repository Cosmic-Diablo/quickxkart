import { escapeHtml, layout, rupees } from './shared.js';

export interface OrderPlacedData {
  name: string;
  orderId: number;
  totalPaise: number;
  itemCount: number;
}

export function orderPlacedTemplate(data: OrderPlacedData) {
  const safeName = escapeHtml(data.name);
  const subject = `Your QuickXKart order #${data.orderId} is confirmed`;
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>Thanks for your order! Here's a quick summary:</p>
     <table style="width:100%;border-collapse:collapse;margin:16px 0;">
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Order ID</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">#${data.orderId}</td></tr>
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Items</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${data.itemCount}</td></tr>
       <tr><td style="padding:8px;"><strong>Total</strong></td><td style="padding:8px;">${rupees(data.totalPaise)}</td></tr>
     </table>
     <p>We'll email you again as soon as your order ships.</p>`,
  );
  const text = `Hi ${data.name},\n\nThanks for your order!\nOrder ID: #${data.orderId}\nItems: ${data.itemCount}\nTotal: ${rupees(data.totalPaise)}\n\nWe'll email you again as soon as your order ships.`;
  return { subject, html, text };
}
