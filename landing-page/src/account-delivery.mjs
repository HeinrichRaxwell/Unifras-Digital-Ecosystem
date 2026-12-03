/* The queue consumer calls the provider, never an HTTP account handler. */
export async function deliverAccountEmail(env, mail) {
  if (mail.skip) return;
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) throw new Error('ACCOUNT_EMAIL_UNCONFIGURED');
  if (mail.expiresAt && mail.expiresAt <= Date.now()) return;
  const result = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(12_000),
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json',
      ...(mail.deliveryId ? { 'Idempotency-Key': mail.deliveryId } : {}) },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [mail.kepada], subject: mail.subjek, html: mail.html }),
  });
  if (!result.ok) throw new Error('ACCOUNT_EMAIL_DELIVERY_FAILED');
}
