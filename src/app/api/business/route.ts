import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const businessSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["RESTAURANT", "SALON", "CLINIC", "GYM", "RETAIL", "HOTEL", "OTHER"]),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  googlePlaceId: z.string().optional(),
  yelpBusinessId: z.string().optional(),
  supportEmail: z.string().email().optional(),
  responseSignature: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const businesses = await prisma.business.findMany({
    where: { ownerId: session.user.id },
    include: {
      locations: { select: { id: true, name: true, isActive: true } },
      _count: { select: { locations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ businesses });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan = (session.user as any).plan;

  // Check plan limits
  const businessCount = await prisma.business.count({ where: { ownerId: session.user.id } });
  if (plan === "FREE" && businessCount >= 1) {
    return NextResponse.json({ error: "Free plan limited to 1 location. Upgrade to add more." }, { status: 403 });
  }
  if (plan === "PRO" && businessCount >= 3) {
    return NextResponse.json({ error: "Pro plan limited to 3 businesses. Upgrade to Agency." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = businessSchema.parse(body);

    const business = await prisma.business.create({
      data: { ...data, ownerId: session.user.id },
    });

    return NextResponse.json({ business }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
