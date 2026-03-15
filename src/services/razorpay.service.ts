import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const PLAN_IDS = {
  PRO: process.env.RAZORPAY_PRO_PLAN_ID!,
  AGENCY: process.env.RAZORPAY_AGENCY_PLAN_ID!,
};

export const PLAN_PRICES = {
  PRO: 3900,   // in paise/cents ×100 — $39
  AGENCY: 7800, // $78
};

export async function createSubscription(
  planId: string,
  totalCount: number = 120 // ~10 years
) {
  return razorpay.subscriptions.create({
    plan_id: planId,
    quantity: 1,
    total_count: totalCount,
    notify_info: {},
  });
}

export async function fetchSubscription(subscriptionId: string) {
  return razorpay.subscriptions.fetch(subscriptionId);
}

export async function cancelSubscription(subscriptionId: string) {
  return razorpay.subscriptions.cancel(subscriptionId, false);
}

export function verifyWebhookSignature(
  body: string,
  signature: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}

export function mapRazorpayStatus(status: string): string {
  const map: Record<string, string> = {
    active: "ACTIVE",
    pending: "TRIALING",
    halted: "PAST_DUE",
    cancelled: "CANCELLED",
    completed: "CANCELLED",
    expired: "CANCELLED",
  };
  return map[status] || "TRIALING";
}
