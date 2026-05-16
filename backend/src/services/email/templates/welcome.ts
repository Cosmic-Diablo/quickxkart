import { escapeHtml, layout } from './shared.js';

export function welcomeTemplate(name: string) {
  const safeName = escapeHtml(name);
  const subject = 'Welcome to QuickXKart!';
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>Welcome to QuickXKart — your destination for Indian fashion. We're thrilled to have you on board.</p>
     <p>Browse new arrivals, build your wishlist, and enjoy fast delivery across India.</p>
     <p>Happy shopping!</p>`,
  );
  const text = `Hi ${name},\n\nWelcome to QuickXKart! Browse new arrivals, build your wishlist, and enjoy fast delivery across India.\n\nHappy shopping!`;
  return { subject, html, text };
}
