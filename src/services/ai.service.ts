import OpenAI from "openai";
import { BusinessType } from "@prisma/client";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Business-type tone guidelines ───────────────────────────────────────────
const TONE_GUIDES: Record<BusinessType, string> = {
  RESTAURANT:
    "warm, hospitable, food-passionate tone. Mention your commitment to fresh ingredients and dining experience.",
  SALON:
    "caring, professional tone focused on beauty and personal service. Emphasize your stylists' expertise.",
  CLINIC:
    "empathetic, reassuring, and professional medical tone. Never admit fault, emphasize patient care standards.",
  GYM: "energetic, motivating tone. Emphasize community, fitness goals, and equipment quality.",
  RETAIL:
    "friendly, helpful retail tone. Emphasize product quality, value, and excellent customer service.",
  HOTEL:
    "refined, hospitable tone emphasizing comfort, amenities, and personalized service.",
  OTHER:
    "professional yet friendly tone focused on customer satisfaction and quality service.",
};

// ─── Sentiment Analysis ───────────────────────────────────────────────────────
export async function analyzeSentiment(reviewText: string) {
  const prompt = `Analyze the sentiment of this customer review and respond ONLY with valid JSON.

Review: "${reviewText}"

Return this exact JSON structure:
{
  "score": <float from -1.0 (very negative) to 1.0 (very positive)>,
  "label": <"POSITIVE" | "NEUTRAL" | "NEGATIVE" | "VERY_NEGATIVE">,
  "urgencyScore": <integer 0-100, higher = more urgent attention needed>,
  "categories": <array of complaint categories from: ["rude_staff","slow_service","food_quality","cleanliness","pricing","wait_time","ambiance","product_quality","billing","communication","other"]>,
  "keywords": <array of key negative/positive words found in the review>
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.1,
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return result;
}

// ─── AI Response Generator ─────────────────────────────────────────────────
export async function generateReviewResponse({
  reviewText,
  authorName,
  rating,
  businessName,
  businessType,
  supportEmail,
  responseSignature,
}: {
  reviewText: string;
  authorName: string;
  rating: number;
  businessName: string;
  businessType: BusinessType;
  supportEmail?: string;
  responseSignature?: string;
}) {
  const toneGuide = TONE_GUIDES[businessType];
  const contact = supportEmail || "our support team";

  const prompt = `You are a professional review response writer for ${businessName}, a ${businessType.toLowerCase()}.

TONE GUIDE: Use a ${toneGuide}

REVIEW DETAILS:
- Author: ${authorName || "Valued Customer"}
- Rating: ${rating}/5 stars
- Review: "${reviewText || "(No written review)"}"

RESPONSE RULES:
1. Address the reviewer by first name if available
2. Thank them for their feedback
3. Acknowledge specific complaints mentioned (do NOT be generic)
4. Apologize sincerely if rating ≤ 3 stars
5. For rating ≤ 2: offer to resolve offline via ${contact}
6. For rating 4-5: express gratitude and invite them back
7. Keep response between 60-120 words
8. End with: "${responseSignature || `Warm regards, The ${businessName} Team`}"
9. Never offer discounts or refunds in the public response
10. Never be defensive or confrontational

Write ONLY the response text, no quotes, no extra formatting:`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 200,
  });

  return {
    draft: completion.choices[0].message.content?.trim() || "",
    promptTokens: completion.usage?.prompt_tokens || 0,
    completionTokens: completion.usage?.completion_tokens || 0,
  };
}
