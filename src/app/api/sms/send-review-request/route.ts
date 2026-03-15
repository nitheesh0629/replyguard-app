import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendSMS, buildReviewRequestSMS } from "@/services/twilio.service";
import { z } from "zod";

const smsSchema = z.object({
  businessId: z.string(),
  customerName: z.string().min(1),
  customerPhone: z.string().min(10),
  reviewLink: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan = (session.user as any).plan;
  if (plan === "FREE") {
    return NextResponse.json({ error: "SMS review requests require Pro plan" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = smsSchema.parse(body);

    // Verify business ownership
    const business = await prisma.business.findFirst({
      where: { id: data.businessId, ownerId: session.user.id },
    });
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    // Build Google review link if not provided
    const reviewLink =
      data.reviewLink ||
      (business.googlePlaceId
        ? `https://search.google.com/local/writereview?placeid=${business.googlePlaceId}`
        : `${process.env.NEXT_PUBLIC_APP_URL}`);

    const message = buildReviewRequestSMS({
      customerName: data.customerName,
      businessName: business.name,
      reviewLink,
    });

    const result = await sendSMS(data.customerPhone, message);

    // Log SMS
    await prisma.sMSLog.create({
      data: {
        businessId: business.id,
        toPhone: data.customerPhone,
        message,
        type: "REVIEW_REQUEST",
        status: result.status === "skipped" ? "SENT" : "SENT",
        twilioSid: result.sid,
      },
    });

    return NextResponse.json({ success: true, sid: result.sid });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error("SMS send error:", err);
    return NextResponse.json({ error: "Failed to send SMS" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");

  const businesses = await prisma.business.findMany({
    where: { ownerId: session.user.id },
    select: { id: true },
  });
  const businessIds = businesses.map((b) => b.id);

  const where: any = { businessId: { in: businessIds } };
  if (businessId && businessIds.includes(businessId)) where.businessId = businessId;

  const logs = await prisma.sMSLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ logs });
}
