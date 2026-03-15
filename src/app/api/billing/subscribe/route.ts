import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createSubscription,
  PLAN_IDS,
  verifyWebhookSignature,
  mapRazorpayStatus,
} from "@/services/razorpay.service";
import { z } from "zod";

const subscribeSchema = z.object({
  plan: z.enum(["PRO", "AGENCY"]),
});

// POST /api/billing/subscribe — initiate subscription
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { plan } = subscribeSchema.parse(await req.json());
    const planId = PLAN_IDS[plan];

    if (!planId) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const subscription = await createSubscription(planId);

    // Update DB with pending subscription
    await prisma.subscription.upsert({
      where: { userId: session.user.id },
      update: {
        plan,
        razorpaySubId: subscription.id,
        status: "TRIALING",
      },
      create: {
        userId: session.user.id,
        plan,
        razorpaySubId: subscription.id,
        status: "TRIALING",
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error("Subscription error:", err);
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}

// GET /api/billing/subscribe — get current subscription
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ subscription });
}
