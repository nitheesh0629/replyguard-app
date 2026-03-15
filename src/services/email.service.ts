import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.SMTP_HOST) {
    console.warn("SMTP not configured — email skipped");
    return;
  }
  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
}

export function negativeReviewEmailTemplate({
  businessName,
  rating,
  authorName,
  reviewText,
  dashboardUrl,
}: {
  businessName: string;
  rating: number;
  authorName: string;
  reviewText: string;
  dashboardUrl: string;
}) {
  return `
<!DOCTYPE html>
<html>
<head><style>
  body { font-family: -apple-system, sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px; }
  .card { background: #1e293b; border-radius: 12px; padding: 24px; max-width: 560px; margin: 0 auto; }
  .badge { background: #dc2626; color: white; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; display: inline-block; }
  .rating { color: #fbbf24; font-size: 24px; }
  .review { background: #0f172a; border-left: 3px solid #dc2626; padding: 12px 16px; border-radius: 4px; margin: 16px 0; font-style: italic; }
  .btn { background: #6366f1; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; display: inline-block; margin-top: 16px; font-weight: 600; }
</style></head>
<body>
  <div class="card">
    <span class="badge">⚠️ NEGATIVE REVIEW ALERT</span>
    <h2 style="margin: 16px 0 8px">${businessName}</h2>
    <div class="rating">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</div>
    <p><strong>${authorName}</strong> just left a ${rating}-star review:</p>
    <div class="review">"${reviewText}"</div>
    <p>Respond quickly to protect your reputation.</p>
    <a href="${dashboardUrl}" class="btn">Respond Now →</a>
  </div>
</body>
</html>`;
}
