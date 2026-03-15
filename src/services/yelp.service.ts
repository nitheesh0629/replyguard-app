// Yelp Fusion API — Review Fetcher
// Note: Yelp Fusion API v3 provides limited review data (3 reviews max).
// For production review monitoring: use Yelp Knowledge API (enterprise).

const YELP_API_BASE = "https://api.yelp.com/v3";

interface YelpReview {
  id: string;
  rating: number;
  user: { name: string; image_url: string };
  text: string;
  time_created: string;
  url: string;
}

async function yelpFetch(path: string) {
  const response = await fetch(`${YELP_API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.YELP_API_KEY}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) throw new Error(`Yelp API error: ${response.status}`);
  return response.json();
}

export async function fetchYelpReviews(businessId: string): Promise<
  Array<{
    externalId: string;
    authorName: string;
    authorPhoto: string;
    rating: number;
    text: string;
    publishedAt: Date;
  }>
> {
  if (!process.env.YELP_API_KEY) {
    console.warn("YELP_API_KEY not set — skipping Yelp review fetch");
    return [];
  }

  try {
    const data = await yelpFetch(`/businesses/${businessId}/reviews?limit=50&sort_by=date`);
    const reviews: YelpReview[] = data.reviews || [];

    return reviews.map((r) => ({
      externalId: `yelp_${r.id}`,
      authorName: r.user.name,
      authorPhoto: r.user.image_url,
      rating: r.rating,
      text: r.text,
      publishedAt: new Date(r.time_created),
    }));
  } catch (err) {
    console.error("Yelp fetch error:", err);
    return [];
  }
}

export async function getYelpBusinessDetails(businessId: string) {
  return yelpFetch(`/businesses/${businessId}`);
}

export async function searchYelpBusinesses(term: string, location: string) {
  return yelpFetch(
    `/businesses/search?term=${encodeURIComponent(term)}&location=${encodeURIComponent(location)}&limit=10`
  );
}
