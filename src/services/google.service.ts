// Google Places API — Review Fetcher
// Note: Google's Places API v1 doesn't directly expose review bodies.
// We use the Places Details endpoint which returns up to 5 most-recent reviews.
// For production: use Google My Business API (OAuth) for full review access.

const GOOGLE_API_BASE = "https://maps.googleapis.com/maps/api/place";

interface GoogleReview {
  author_name: string;
  author_url: string;
  profile_photo_url: string;
  rating: number;
  relative_time_description: string;
  text: string;
  time: number; // Unix timestamp
}

export async function fetchGoogleReviews(placeId: string): Promise<
  Array<{
    externalId: string;
    authorName: string;
    authorPhoto: string;
    rating: number;
    text: string;
    publishedAt: Date;
  }>
> {
  if (!process.env.GOOGLE_PLACES_API_KEY) {
    console.warn("GOOGLE_PLACES_API_KEY not set — skipping Google review fetch");
    return [];
  }

  const url = `${GOOGLE_API_BASE}/details/json?place_id=${placeId}&fields=reviews,rating&key=${process.env.GOOGLE_PLACES_API_KEY}&language=en`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.status !== "OK") {
    console.error("Google Places API error:", data.status, data.error_message);
    return [];
  }

  const reviews: GoogleReview[] = data.result?.reviews || [];

  return reviews.map((r) => ({
    externalId: `google_${placeId}_${r.time}_${Buffer.from(r.author_name).toString("base64").slice(0, 8)}`,
    authorName: r.author_name,
    authorPhoto: r.profile_photo_url,
    rating: r.rating,
    text: r.text,
    publishedAt: new Date(r.time * 1000),
  }));
}

export async function getGooglePlaceDetails(placeId: string) {
  const url = `${GOOGLE_API_BASE}/details/json?place_id=${placeId}&fields=name,rating,user_ratings_total,formatted_address&key=${process.env.GOOGLE_PLACES_API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  return data.result || null;
}

export async function searchGooglePlaces(query: string) {
  const url = `${GOOGLE_API_BASE}/textsearch/json?query=${encodeURIComponent(query)}&key=${process.env.GOOGLE_PLACES_API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  return data.results || [];
}
