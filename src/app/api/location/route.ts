import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const locationSchema = z.object({
  businessId: z.string(),
  name: z.string().min(2),
  address: z.string().min(5),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default("US"),
  timezone: z.string().default("America/New_York"),
  googlePlaceId: z.string().optional(),
  yelpBusinessId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = locationSchema.parse(body);

    // Verify business ownership
    const business = await prisma.business.findFirst({
      where: { id: data.businessId, ownerId: session.user.id },
    });
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const plan = (session.user as any).plan;
    const locationCount = await prisma.location.count({ where: { businessId: data.businessId } });

    if (plan === "FREE" && locationCount >= 1) {
      return NextResponse.json({ error: "Free plan limited to 1 location" }, { status: 403 });
    }
    if (plan === "PRO" && locationCount >= 5) {
      return NextResponse.json({ error: "Pro plan limited to 5 locations per business" }, { status: 403 });
    }

    const location = await prisma.location.create({ data });
    return NextResponse.json({ location }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");

  const where: any = {};
  if (businessId) {
    const business = await prisma.business.findFirst({
      where: { id: businessId, ownerId: session.user.id },
    });
    if (!business) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    where.businessId = businessId;
  } else {
    const businesses = await prisma.business.findMany({
      where: { ownerId: session.user.id },
      select: { id: true },
    });
    where.businessId = { in: businesses.map((b) => b.id) };
  }

  const locations = await prisma.location.findMany({
    where,
    include: { _count: { select: { reviews: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ locations });
}
