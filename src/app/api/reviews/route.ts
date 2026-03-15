import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const source = searchParams.get("source");
    const rating = searchParams.get("rating");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const locationId = searchParams.get("locationId");

    // Get user's businesses → locations
    const businesses = await prisma.business.findMany({
      where: { ownerId: session.user.id },
      select: { locations: { select: { id: true } } },
    });
    const locationIds = businesses.flatMap((b) => b.locations.map((l) => l.id));

    const where: any = { locationId: { in: locationIds } };
    if (locationId && locationIds.includes(locationId)) where.locationId = locationId;
    if (source) where.source = source;
    if (rating) where.rating = { lte: parseInt(rating) };
    if (status === "unresponded") {
      where.OR = [
        { aiResponse: null },
        { aiResponse: { status: "PENDING" } },
      ];
    }

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          aiResponse: true,
          sentimentScore: true,
          location: { select: { name: true, business: { select: { name: true, type: true } } } },
        },
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    return NextResponse.json({
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Reviews API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
