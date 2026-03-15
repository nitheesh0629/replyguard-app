import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const businesses = await prisma.business.findMany({
      where: { ownerId: session.user.id },
      select: { locations: { select: { id: true } } },
    });
    const locationIds = businesses.flatMap((b) => b.locations.map((l) => l.id));

    if (locationIds.length === 0) {
      return NextResponse.json({
        totalReviews: 0,
        avgRating: 0.0,
        positiveCount: 0,
        negativeCount: 0,
        neutralCount: 0,
        pendingResponses: 0,
        positiveRate: 0,
        recentReviews: [],
        ratingDistribution: [],
      });
    }

    const [
      totalReviews,
      avgRatingResult,
      positiveCount,
      negativeCount,
      pendingResponses,
      recentReviews,
      ratingDistribution,
    ] = await Promise.all([
      prisma.review.count({ where: { locationId: { in: locationIds } } }),

      prisma.review.aggregate({
        where: { locationId: { in: locationIds } },
        _avg: { rating: true },
      }),

      prisma.review.count({
        where: { locationId: { in: locationIds }, rating: { gte: 4 } },
      }),

      prisma.review.count({
        where: { locationId: { in: locationIds }, rating: { lte: 3 } },
      }),

      prisma.aIResponse.count({
        where: {
          status: "PENDING",
          review: { locationId: { in: locationIds } },
        },
      }),

      // Fix raw query: use double quotes for Exact Prisma Column names
      prisma.$queryRaw<Array<{ date: string; count: number }>>`
        SELECT 
          DATE("publishedAt") as date,
          COUNT(*)::int as count
        FROM reviews
        WHERE "locationId" = ANY(${locationIds}::text[])
          AND "publishedAt" >= NOW() - INTERVAL '30 days'
        GROUP BY DATE("publishedAt")
        ORDER BY date ASC
      `,

      prisma.review.groupBy({
        by: ["rating"],
        where: { locationId: { in: locationIds } },
        _count: { rating: true },
      }),
    ]);

    return NextResponse.json({
      totalReviews,
      avgRating: Number((avgRatingResult._avg.rating || 0).toFixed(1)),
      positiveCount,
      negativeCount,
      neutralCount: totalReviews - positiveCount - negativeCount,
      pendingResponses,
      positiveRate:
        totalReviews > 0 ? Math.round((positiveCount / totalReviews) * 100) : 0,
      recentReviews,
      ratingDistribution: ratingDistribution.map((r) => ({
        rating: r.rating,
        count: r._count.rating,
      })),
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
