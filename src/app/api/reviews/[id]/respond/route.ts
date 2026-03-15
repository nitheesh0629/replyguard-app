import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const respondSchema = z.object({
  action: z.enum(["approve", "edit", "reject"]),
  finalText: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan = (session.user as any).plan;
  if (plan === "FREE") {
    return NextResponse.json({ error: "AI responses require Pro plan" }, { status: 403 });
  }

  const review = await prisma.review.findUnique({
    where: { id: params.id },
    include: {
      aiResponse: true,
      location: { include: { business: true } },
    },
  });

  if (!review) return NextResponse.json({ error: "Review not found" }, { status: 404 });
  if (review.location.business.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, finalText } = respondSchema.parse(body);

    let updatedResponse;

    if (action === "approve") {
      updatedResponse = await prisma.aIResponse.update({
        where: { reviewId: review.id },
        data: {
          status: "APPROVED",
          finalText: review.aiResponse?.draft,
          sentAt: new Date(),
        },
      });
    } else if (action === "edit") {
      if (!finalText) return NextResponse.json({ error: "finalText required" }, { status: 400 });
      updatedResponse = await prisma.aIResponse.update({
        where: { reviewId: review.id },
        data: { status: "EDITED", finalText, sentAt: new Date() },
      });
    } else {
      updatedResponse = await prisma.aIResponse.update({
        where: { reviewId: review.id },
        data: { status: "PENDING" },
      });
    }

    // Mark review as read
    await prisma.review.update({ where: { id: review.id }, data: { isNew: false } });

    return NextResponse.json({ aiResponse: updatedResponse });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
