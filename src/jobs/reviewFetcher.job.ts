import { prisma } from "@/lib/prisma";
import { fetchGoogleReviews } from "@/services/google.service";
import { fetchYelpReviews } from "@/services/yelp.service";
import { analyzeSentiment, generateReviewResponse } from "@/services/ai.service";
import { sendSMS, buildNegativeReviewAlertSMS } from "@/services/twilio.service";
import { sendEmail, negativeReviewEmailTemplate } from "@/services/email.service";
import { ReviewSource } from "@prisma/client";

export async function runReviewFetcherJob() {
  console.log(`[ReviewFetcher] Starting at ${new Date().toISOString()}`);

  // Get all active locations with their business details
  const locations = await prisma.location.findMany({
    where: { isActive: true },
    include: { business: { include: { owner: true } } },
  });

  console.log(`[ReviewFetcher] Processing ${locations.length} locations`);

  for (const location of locations) {
    try {
      const allReviews: Array<{
        externalId: string;
        authorName: string;
        authorPhoto: string;
        rating: number;
        text: string;
        publishedAt: Date;
        source: ReviewSource;
      }> = [];

      // Fetch from Google
      if (location.googlePlaceId) {
        const googleReviews = await fetchGoogleReviews(location.googlePlaceId);
        allReviews.push(
          ...googleReviews.map((r) => ({ ...r, source: "GOOGLE" as ReviewSource }))
        );
      }

      // Fetch from Yelp
      if (location.yelpBusinessId) {
        const yelpReviews = await fetchYelpReviews(location.yelpBusinessId);
        allReviews.push(
          ...yelpReviews.map((r) => ({ ...r, source: "YELP" as ReviewSource }))
        );
      }

      // Check which reviews are new
      for (const review of allReviews) {
        const existing = await prisma.review.findUnique({
          where: {
            locationId_source_externalId: {
              locationId: location.id,
              source: review.source,
              externalId: review.externalId,
            },
          },
        });

        if (existing) continue; // Already stored

        // Save new review
        const savedReview = await prisma.review.create({
          data: {
            locationId: location.id,
            source: review.source,
            externalId: review.externalId,
            authorName: review.authorName,
            authorPhoto: review.authorPhoto,
            rating: review.rating,
            text: review.text,
            publishedAt: review.publishedAt,
            isNew: true,
          },
        });

        console.log(
          `[ReviewFetcher] New review saved: ${savedReview.id} (${review.rating}★ from ${review.authorName})`
        );

        // Run AI pipeline for new review
        await runAIPipeline(savedReview.id, location.business);
      }
    } catch (err) {
      console.error(`[ReviewFetcher] Error processing location ${location.id}:`, err);
    }
  }

  console.log(`[ReviewFetcher] Completed at ${new Date().toISOString()}`);
}

async function runAIPipeline(
  reviewId: string,
  business: {
    id: string;
    name: string;
    type: any;
    supportEmail: string | null;
    responseSignature: string | null;
    phone: string | null;
    owner: { id: string; email: string; name: string | null; plan: any };
  }
) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review || !review.text) return;

  try {
    // 1. Analyze sentiment
    const sentiment = await analyzeSentiment(review.text);

    await prisma.sentimentScore.create({
      data: {
        reviewId: review.id,
        score: sentiment.score,
        label: sentiment.label,
        urgencyScore: sentiment.urgencyScore,
        categories: sentiment.categories || [],
        keywords: sentiment.keywords || [],
      },
    });

    // 2. Generate AI response (only for PRO/AGENCY plans)
    if (business.owner.plan !== "FREE") {
      const aiResult = await generateReviewResponse({
        reviewText: review.text,
        authorName: review.authorName || "Valued Customer",
        rating: review.rating,
        businessName: business.name,
        businessType: business.type,
        supportEmail: business.supportEmail || undefined,
        responseSignature: business.responseSignature || undefined,
      });

      await prisma.aIResponse.create({
        data: {
          reviewId: review.id,
          draft: aiResult.draft,
          status: "PENDING",
          promptTokens: aiResult.promptTokens,
          completionTokens: aiResult.completionTokens,
        },
      });
    }

    // 3. Send alerts for negative reviews (≤ 3 stars)
    if (review.rating <= 3) {
      const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/reviews`;

      // Create in-app notification
      await prisma.notification.create({
        data: {
          userId: business.owner.id,
          reviewId: review.id,
          type: "NEGATIVE_REVIEW",
          title: `⚠️ ${review.rating}★ review on ${business.name}`,
          message: `${review.authorName} left a ${review.rating}-star review: "${review.text?.slice(0, 100)}..."`,
        },
      });

      // Email alert
      await sendEmail({
        to: business.owner.email,
        subject: `⚠️ New ${review.rating}★ review — ${business.name}`,
        html: negativeReviewEmailTemplate({
          businessName: business.name,
          rating: review.rating,
          authorName: review.authorName || "Anonymous",
          reviewText: review.text,
          dashboardUrl,
        }),
      });

      // SMS alert for PRO/AGENCY
      if (business.owner.plan !== "FREE" && business.phone) {
        await sendSMS(
          business.phone,
          buildNegativeReviewAlertSMS({
            businessName: business.name,
            rating: review.rating,
            authorName: review.authorName || "Anonymous",
            reviewSnippet: review.text,
            dashboardUrl,
          })
        );
      }
    } else {
      // General new review notification
      await prisma.notification.create({
        data: {
          userId: business.owner.id,
          reviewId: review.id,
          type: "NEW_REVIEW",
          title: `New ${review.rating}★ review on ${business.name}`,
          message: `${review.authorName} left a review.`,
        },
      });
    }
  } catch (err) {
    console.error(`[AI Pipeline] Error for review ${reviewId}:`, err);
  }
}
