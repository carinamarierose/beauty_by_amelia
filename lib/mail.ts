// Valgfritt: sender e-post via Resend hvis RESEND_API_KEY er satt. Feil svelges – booking skal aldri feile pga. e-post.
export async function sendMail(to: string | undefined, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || "Beauty by Amelia <onboarding@resend.dev>", to, subject, html }),
    });
  } catch { /* ignorer */ }
}
