// Resend only delivers to other people from a domain verified there. Its shared
// resend.dev sender reaches the account owner alone, so it counts as not set up:
// otherwise builders would be told to check for an email that never arrives.
const sender = () => (process.env.RESEND_FROM || '').trim();
export const mailReady = () => Boolean(process.env.RESEND_API_KEY && sender() && !/@resend\.dev>?$/i.test(sender()));

// The builder's name is left out on purpose. Email addresses are not verified at
// signup, so a name could carry a stranger's message to someone else's inbox.
export async function sendReset(to, link, fetcher = fetch) {
  const response = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: sender(),
      to: [to],
      subject: 'Reset your Builder Cloud password',
      text: `Someone asked to reset the password for your Solana Ghana Builder Cloud account.\n\nChoose a new password:\n${link}\n\nThe link works once and expires in one hour. If this was not you, ignore this email and your password stays the same.`,
      html: `<div style="font:16px/1.6 Arial,sans-serif;color:#160b30;max-width:480px"><h2 style="margin:0 0 12px">Reset your password</h2><p>Someone asked to reset the password for your Solana Ghana Builder Cloud account.</p><p style="margin:24px 0"><a href="${link}" style="background:#5f3dd0;color:#ffffff;padding:13px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Choose a new password</a></p><p>The link works once and expires in one hour. If this was not you, ignore this email and your password stays the same.</p></div>`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
}
