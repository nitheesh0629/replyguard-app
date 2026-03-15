"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Star, CheckCircle, Edit3, AlertTriangle, Filter,
  RefreshCw, ThumbsUp, Loader2, ChevronDown, ChevronUp
} from "lucide-react";

interface Review {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  publishedAt: string;
  source: "GOOGLE" | "YELP";
  location: { name: string; business: { name: string; type: string } };
  aiResponse?: { id: string; status: string; draft: string; finalText?: string };
  sentimentScore?: { label: string; urgencyScore: number; categories: string[] };
}

const SOURCE_BADGES: Record<string, JSX.Element> = {
  GOOGLE: <span className="badge badge-info">G Google</span>,
  YELP: <span className="badge badge-negative">Y Yelp</span>,
};

const URGENCY_COLORS: Record<string, string> = {
  CRITICAL: "priority-critical",
  HIGH: "priority-high",
  MEDIUM: "priority-medium",
  LOW: "priority-low",
};

function urgencyFromScore(score: number) {
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 40) return "MEDIUM";
  return "LOW";
}

function ReviewCard({ review, onRespond }: { review: Review; onRespond: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(review.aiResponse?.draft || "");
  const [responding, setResponding] = useState(false);

  const urgency = review.sentimentScore ? urgencyFromScore(review.sentimentScore.urgencyScore) : "LOW";
  const status = review.aiResponse?.status;

  const handleAction = async (action: "approve" | "edit" | "reject", text?: string) => {
    setResponding(true);
    await fetch(`/api/reviews/${review.id}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, finalText: text }),
    });
    setResponding(false);
    setEditing(false);
    onRespond();
  };

  return (
    <div className={`glass-card p-5 ${URGENCY_COLORS[urgency]} fade-in-up`}>
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-bold text-slate-900 text-sm">{review.authorName || "Anonymous"}</span>
            <span className="stars text-sm">
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
            </span>
            {SOURCE_BADGES[review.source]}
            {review.sentimentScore && (
              <span className={`badge ${
                urgency === "CRITICAL" || urgency === "HIGH" ? "badge-negative" : urgency === "MEDIUM" ? "badge-warning" : "badge-positive"
              }`}>
                {urgency}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {review.location.business.name} · {review.location.name} ·{" "}
            {new Date(review.publishedAt).toLocaleDateString()}
          </p>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="text-slate-500 hover:text-slate-900 transition-colors shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Review text */}
      <p className="text-slate-600 text-sm leading-relaxed mb-4">
        {review.text ? (
          expanded
            ? review.text
            : review.text.length > 200
            ? review.text.slice(0, 200) + "..."
            : review.text
        ) : <span className="text-slate-600 italic">(No written review)</span>}
      </p>

      {/* Sentiment categories */}
      {review.sentimentScore?.categories?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {review.sentimentScore.categories.map((cat) => (
            <span key={cat} className="badge badge-neutral text-xs">
              {cat.replace(/_/g, " ")}
            </span>
          ))}
        </div>
      )}

      {/* AI Response Section */}
      {review.aiResponse && (
        <div className="border-t border-slate-200 mt-4 pt-4">
          <p className="text-xs font-semibold text-indigo-400 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block" />
            AI Draft Response
            {status && (
              <span className={`badge ml-2 ${
                status === "APPROVED" || status === "EDITED" ? "badge-positive" : "badge-warning"
              }`}>
                {status}
              </span>
            )}
          </p>

          {editing ? (
            <div className="space-y-3">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={5}
                className="input-field resize-none text-sm"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleAction("edit", editText)}
                  disabled={responding}
                  className="btn-primary text-sm py-1.5 px-4"
                >
                  {responding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  Save & Approve
                </button>
                <button onClick={() => setEditing(false)} className="btn-secondary text-sm py-1.5 px-4">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 leading-relaxed border border-slate-200">
                {status === "APPROVED" || status === "EDITED"
                  ? review.aiResponse.finalText
                  : review.aiResponse.draft}
              </div>

              {(status === "PENDING" || !status) && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => handleAction("approve")}
                    disabled={responding}
                    className="btn-primary text-sm py-1.5 px-4"
                  >
                    {responding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsUp className="w-3.5 h-3.5" />}
                    Approve & Send
                  </button>
                  <button
                    onClick={() => { setEditing(true); setEditText(review.aiResponse?.draft || ""); }}
                    className="btn-secondary text-sm py-1.5 px-4"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!review.aiResponse && review.rating <= 3 && (
        <div className="border-t border-slate-200 mt-4 pt-4">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />
            Upgrade to Pro to get AI-generated responses
          </p>
        </div>
      )}
    </div>
  );
}

export default function ReviewFeedPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ rating: "", source: "", status: "" });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
      ...(filter.rating ? { rating: filter.rating } : {}),
      ...(filter.source ? { source: filter.source } : {}),
      ...(filter.status ? { status: filter.status } : {}),
    });
    const res = await fetch(`/api/reviews?${params}`);
    const data = await res.json();
    setReviews(data.reviews || []);
    setTotal(data.pagination?.total || 0);
    setLoading(false);
  }, [page, filter]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Review Feed</h1>
          <p className="text-slate-500 text-sm mt-0.5">{total} total reviews</p>
        </div>
        <button onClick={fetchReviews} className="btn-secondary text-sm py-2 px-4">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            className="input-field w-auto text-sm py-1.5"
            value={filter.rating}
            onChange={(e) => { setFilter({ ...filter, rating: e.target.value }); setPage(1); }}
          >
            <option value="">All Ratings</option>
            <option value="2">≤ 2 Stars</option>
            <option value="3">≤ 3 Stars</option>
            <option value="4">≤ 4 Stars</option>
          </select>
          <select
            className="input-field w-auto text-sm py-1.5"
            value={filter.source}
            onChange={(e) => { setFilter({ ...filter, source: e.target.value }); setPage(1); }}
          >
            <option value="">All Sources</option>
            <option value="GOOGLE">Google</option>
            <option value="YELP">Yelp</option>
          </select>
          <select
            className="input-field w-auto text-sm py-1.5"
            value={filter.status}
            onChange={(e) => { setFilter({ ...filter, status: e.target.value }); setPage(1); }}
          >
            <option value="">All Status</option>
            <option value="unresponded">Needs Response</option>
          </select>
        </div>
      </div>

      {/* Review list */}
      {loading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Star className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-500">No reviews match your filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} onRespond={fetchReviews} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary text-sm py-1.5 px-4 disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-slate-500 text-sm">Page {page} of {Math.ceil(total / 10)}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * 10 >= total}
            className="btn-secondary text-sm py-1.5 px-4 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
