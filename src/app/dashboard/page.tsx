"use client";

import { useEffect, useState } from "react";
import {
  Star, TrendingUp, MessageSquare, AlertTriangle,
  Clock, CheckCircle, ArrowUp, ArrowDown, RefreshCw
} from "lucide-react";
import Link from "next/link";

interface AnalyticsData {
  totalReviews: number;
  avgRating: number;
  positiveCount: number;
  negativeCount: number;
  pendingResponses: number;
  positiveRate: number;
  ratingDistribution: Array<{ rating: number; count: number }>;
  recentReviews: Array<{ date: string; count: number }>;
}

interface RecentReview {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  publishedAt: string;
  source: string;
  location: { name: string; business: { name: string } };
  aiResponse?: { status: string; draft: string };
  sentimentScore?: { label: string; urgencyScore: number };
}

const SENTIMENT_COLORS: Record<string, string> = {
  POSITIVE: "badge-positive",
  NEUTRAL: "badge-neutral",
  NEGATIVE: "badge-warning",
  VERY_NEGATIVE: "badge-negative",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="stars text-sm">
      {"★".repeat(rating)}{"☆".repeat(5 - rating)}
    </span>
  );
}

export default function DashboardOverview() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentReviews, setRecentReviews] = useState<RecentReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics").then((r) => r.json()),
      fetch("/api/reviews?limit=5").then((r) => r.json()),
    ]).then(([analyticsData, reviewsData]) => {
      setAnalytics(analyticsData);
      setRecentReviews(reviewsData.reviews || []);
      setLoading(false);
    });
  }, []);

  const kpis = analytics
    ? [
        {
          label: "Total Reviews",
          value: analytics.totalReviews.toLocaleString(),
          icon: Star,
          color: "text-yellow-400",
          bg: "bg-yellow-50",
          trend: null,
        },
        {
          label: "Average Rating",
          value: analytics.avgRating.toFixed(1) + " ★",
          icon: TrendingUp,
          color: "text-indigo-400",
          bg: "bg-indigo-50",
          trend: null,
        },
        {
          label: "Positive Rate",
          value: analytics.positiveRate + "%",
          icon: CheckCircle,
          color: "text-green-400",
          bg: "bg-green-50",
          trend: "up",
        },
        {
          label: "Pending Responses",
          value: analytics.pendingResponses.toString(),
          icon: Clock,
          color: analytics.pendingResponses > 0 ? "text-orange-400" : "text-slate-500",
          bg: analytics.pendingResponses > 0 ? "bg-orange-50" : "bg-slate-50",
          trend: null,
        },
      ]
    : [];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Your review monitoring overview</p>
        </div>
        <button
          onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 500); }}
          className="btn-secondary text-sm py-2 px-4"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)
          : kpis.map((kpi) => (
              <div key={kpi.label} className="glass-card p-5 fade-in-up">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                  </div>
                  {kpi.trend === "up" && (
                    <div className="flex items-center gap-1 text-green-400 text-xs">
                      <ArrowUp className="w-3 h-3" /> 12%
                    </div>
                  )}
                </div>
                <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{kpi.label}</p>
              </div>
            ))}
      </div>

      {/* Rating Distribution */}
      {analytics && !loading && (
        <div className="glass-card p-6">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            Rating Distribution
          </h2>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const found = analytics.ratingDistribution.find((r) => r.rating === star);
              const count = found?.count || 0;
              const pct = analytics.totalReviews > 0 ? (count / analytics.totalReviews) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-sm text-yellow-400 w-6 shrink-0">{star}★</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: star >= 4 ? "#22c55e" : star === 3 ? "#eab308" : "#ef4444",
                      }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-10 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Reviews */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            Recent Reviews
          </h2>
          <Link href="/dashboard/reviews" className="text-indigo-400 text-sm hover:text-indigo-300">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-20 rounded-lg" />)}
          </div>
        ) : recentReviews.length === 0 ? (
          <div className="text-center py-12">
            <Star className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No reviews yet. Add a location to start monitoring.</p>
            <Link href="/dashboard/locations" className="btn-primary text-sm py-2 px-4 mt-4 inline-flex">
              Add Location
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentReviews.map((review) => (
              <div
                key={review.id}
                className={`p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-200 transition-colors ${
                  review.sentimentScore && review.sentimentScore.urgencyScore >= 60
                    ? "priority-high"
                    : review.rating <= 3
                    ? "priority-medium"
                    : "priority-low"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm text-slate-900">{review.authorName || "Anonymous"}</span>
                      <StarRating rating={review.rating} />
                      <span className="text-xs text-slate-600 ml-auto shrink-0">
                        {review.location.business.name}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs line-clamp-2">{review.text || "(No written review)"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {review.sentimentScore && (
                      <span className={`badge ${SENTIMENT_COLORS[review.sentimentScore.label] || "badge-neutral"}`}>
                        {review.sentimentScore.label.replace("_", " ")}
                      </span>
                    )}
                    {review.aiResponse && (
                      <span className={`badge ${review.aiResponse.status === "PENDING" ? "badge-warning" : "badge-positive"}`}>
                        {review.aiResponse.status === "PENDING" ? "AI Ready" : review.aiResponse.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { href: "/dashboard/reviews", label: "Review Inbox", icon: MessageSquare, desc: "Manage & respond to reviews", color: "indigo" },
          { href: "/dashboard/sms", label: "Request Reviews", icon: Star, desc: "Send SMS to happy customers", color: "green" },
          { href: "/dashboard/analytics", label: "View Analytics", icon: TrendingUp, desc: "Charts and sentiment trends", color: "cyan" },
        ].map((action) => (
          <Link key={action.href} href={action.href} className="glass-card p-5 hover:border-indigo-200 transition-all group flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg bg-${action.color}-500/10 flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <action.icon className={`w-5 h-5 text-${action.color}-400`} />
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-900">{action.label}</p>
              <p className="text-xs text-slate-500">{action.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
