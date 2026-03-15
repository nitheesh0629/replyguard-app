import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature, mapRazorpayStatus } from "@/services/razorpay.service";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  // Verify webhook authenticity
  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);
  const eventType: string = event.event;
  const payload = event.payload;

  console.log(`[Razorpay Webhook] Event: ${eventType}`);

  try {
    if (eventType === "subscription.activated") {
      const sub = payload.subscription.entity;
      await prisma.subscription.updateMany({
        where: { razorpaySubId: sub.id },
        data: {
          status: "ACTIVE",
          currentPeriodStart: new Date(sub.current_start * 1000),
          currentPeriodEnd: new Date(sub.current_end * 1000),
        },
      });

      // Update user plan
      const subscription = await prisma.subscription.findFirst({
        where: { razorpaySubId: sub.id },
      });
      if (subscription) {
        await prisma.user.update({
          where: { id: subscription.userId },
          data: { plan: subscription.plan },
        });
      }
    }

    if (eventType === "subscription.cancelled" || eventType === "subscription.completed") {
      const sub = payload.subscription.entity;
      await prisma.subscription.updateMany({
        where: { razorpaySubId: sub.id },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });

      const subscription = await prisma.subscription.findFirst({
        where: { razorpaySubId: sub.id },
      });
      if (subscription) {
        await prisma.user.update({
          where: { id: subscription.userId },
          data: { plan: "FREE" },
        });
      }
    }

    if (eventType === "subscription.halted") {
      const sub = payload.subscription.entity;
      await prisma.subscription.updateMany({
        where: { razorpaySubId: sub.id },
        data: { status: "PAST_DUE" },
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Razorpay Webhook] Error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
