import { escapeHtml, layout } from './shared.js';

export function verifyEmailTemplate(name: string, verifyUrl: string) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(verifyUrl);
  const subject = 'Verify your QuickXKart email';
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>Welcome to QuickXKart! Tap the button below to confirm this is your email and activate your account.</p>
     <p style="margin:28px 0;">
       <a href="${safeUrl}" style="display:inline-block;background:#d6006e;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 32px;border-radius:8px;">Verify my email</a>
     </p>
     <p style="font-size:13px;color:#666;margin:0 0 16px;">Button not working? Paste this link into your browser:<br>
       <a href="${safeUrl}" style="color:#d6006e;word-break:break-all;">${safeUrl}</a>
     </p>
     <p>This link expires in <strong>24 hours</strong>. If you didn't create an account, you can safely ignore this email.</p>`,
  );
  const text = `Hi ${name},\n\nWelcome to QuickXKart! Verify your email by opening this link:\n${verifyUrl}\n\nThis link expires in 24 hours. If you didn't create an account, you can safely ignore this email.`;
  return { subject, html, text };
}
