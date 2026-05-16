import { escapeHtml, layout } from './shared.js';

export interface LowStockData {
  productName: string;
  variantSku: string;
  size: string;
  color: string;
  currentStock: number;
  threshold: number;
}

export function lowStockAlertTemplate(data: LowStockData) {
  const subject = `[Low stock] ${data.variantSku} — ${data.currentStock} left`;
  const html = layout(
    subject,
    `<p><strong>Low stock alert</strong></p>
     <table style="width:100%;border-collapse:collapse;margin:16px 0;">
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Product</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(data.productName)}</td></tr>
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>SKU</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(data.variantSku)}</td></tr>
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Variant</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(data.size)} / ${escapeHtml(data.color)}</td></tr>
       <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Current stock</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${data.currentStock}</td></tr>
       <tr><td style="padding:8px;"><strong>Threshold</strong></td><td style="padding:8px;">${data.threshold}</td></tr>
     </table>
     <p>Restock this variant soon to avoid out-of-stock listings.</p>`,
  );
  const text = `Low stock alert\nProduct: ${data.productName}\nSKU: ${data.variantSku}\nVariant: ${data.size} / ${data.color}\nCurrent stock: ${data.currentStock}\nThreshold: ${data.threshold}`;
  return { subject, html, text };
}
