export const mailReady = () => Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM);

export async function sendResetCode(email, name, code) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM, name: 'TechLearn' },
      to: [{ email }],
      subject: 'Your TechLearn password reset code',
      textContent: `Hello ${name},\n\nYour password reset code is ${code}. It is valid for 30 minutes.\nOpen the Forgot password page, choose "I already have a code" and set a new password.\n\nIf you did not ask for this, ignore this email.`
    }),
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`);
}
