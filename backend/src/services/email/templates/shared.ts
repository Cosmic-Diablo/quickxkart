/**
 * Shared template utilities — keep templates dependency-free.
 */

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function rupees(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`;
}

export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
  <body style="font-family:Arial,sans-serif;background:#f6f6f6;margin:0;padding:24px;">
    <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:8px;padding:24px;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
      <div style="margin-bottom:24px;border-bottom:1px solid #eee;padding-bottom:16px;">
        <img src="https://quickxkart.com/cart-logo.png" alt="QuickXKart Logo" width="44" height="44" style="vertical-align:middle;margin-right:12px;display:inline-block;" />
        <span style="font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:26px;font-weight:bold;vertical-align:middle;letter-spacing:0.02em;line-height:44px;display:inline-block;">
          <span style="color:#1a2d8e;">QUICKX</span><span style="color:#d4006a;">KART</span>
        </span>
      </div>
      ${bodyHtml}
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
      <p style="color:#888;font-size:12px;margin:0;">Sent by QuickXKart. If you did not expect this email, please ignore it.</p>
    </div>
  </body>
</html>`;
}
