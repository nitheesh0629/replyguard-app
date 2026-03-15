import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendSMS(to: string, message: string) {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn("Twilio not configured — SMS skipped");
    return { sid: "mock_sid", status: "skipped" };
  }

  const msg = await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER!,
    to,
  });

  return { sid: msg.sid, status: msg.status };
}

export function buildReviewRequestSMS({
  customerName,
  businessName,
  reviewLink,
}: {
  customerName: string;
  businessName: string;
  reviewLink: string;
}): string {
  return `Hi ${customerName}! Thanks for visiting ${businessName} today. We'd love your feedback. Please take a moment to leave us a review here: ${reviewLink}`;
}

export function buildNegativeReviewAlertSMS({
  businessName,
  rating,
  authorName,
  reviewSnippet,
  dashboardUrl,
}: {
  businessName: string;
  rating: number;
  authorName: string;
  reviewSnippet: string;
  dashboardUrl: string;
}): string {
  return `⚠️ ReplyGuard Alert: ${businessName} received a ${rating}★ review from ${authorName}: "${reviewSnippet.slice(0, 100)}..." Respond now: ${dashboardUrl}`;
}
