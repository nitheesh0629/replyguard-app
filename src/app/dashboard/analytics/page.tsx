"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Star, ThumbsUp, ThumbsDown } from "lucide-react";

const RATING_COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  const pieData = data?.ratingDistribution?.map((r: any, i: number) => ({
    name: `${r.rating} Star`,
    value: r.count,
    color: RATING_COLORS[r.rating - 1],
  })) || [];

  const trendData = data?.recentReviews?.map((r: any) => ({
    date: r.date?.slice(5), // MM-DD
    reviews: Number(r.count),
  })) || [];

  const barData = data?.ratingDistribution?.map((r: any) => ({
    rating: `${r.rating}★`,
    count: r.count,
    fill: RATING_COLORS[r.rating - 1],
  })) || [];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Analytics</h1>
        <p className="text-slate-500 text-sm mt-0.5">Insights from your review data</p>
      </div>

      {/* Summary cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Reviews", value: data?.totalReviews?.toLocaleString(), icon: Star, color: "text-yellow-400", bg: "bg-yellow-50" },
            { label: "Avg Rating", value: data?.avgRating?.toFixed(1) + " ★", icon: TrendingUp, color: "text-indigo-400", bg: "bg-indigo-50" },
            { label: "Positive Reviews", value: data?.positiveCount?.toLocaleString(), icon: ThumbsUp, color: "text-green-400", bg: "bg-green-50" },
            { label: "Negative Reviews", value: data?.negativeCount?.toLocaleString(), icon: ThumbsDown, color: "text-red-400", bg: "bg-red-50" },
          ].map((card) => (
            <div key={card.label} className="glass-card p-5">
              <div className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-4.5 h-4.5 ${card.color}`} />
              </div>
              <p className="text-xl font-black text-slate-900">{card.value ?? "—"}</p>
              <p className="text-xs text-slate-500 mt-0.5">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Review trend */}
        <div className="chart-container">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Review Volume (Last 30 Days)
          </h2>
          {loading ? (
            <div className="skeleton h-48 rounded-lg" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                  labelStyle={{ color: "#f1f5f9" }}
                />
                <Line type="monotone" dataKey="reviews" stroke="#6366f1" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Rating Distribution Bar */}
        <div className="chart-container">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            Rating Distribution
          </h2>
          {loading ? (
            <div className="skeleton h-48 rounded-lg" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="rating" tick={{ fill: "#64748b", fontSize: 12 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                  labelStyle={{ color: "#f1f5f9" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {barData.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pie chart — Sentiment breakdown */}
      {!loading && pieData.length > 0 && (
        <div className="chart-container">
          <h2 className="font-bold text-slate-900 mb-5">Positive vs Negative Breakdown</h2>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <ResponsiveContainer width="100%" height={220} className="max-w-xs mx-auto">
              <PieChart>
                <Pie
                  data={[
                    { name: "Positive (4-5★)", value: data?.positiveCount, color: "#22c55e" },
                    { name: "Neutral (3★)", value: data?.neutralCount, color: "#eab308" },
                    { name: "Negative (1-2★)", value: data?.negativeCount, color: "#ef4444" },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {[{ color: "#22c55e" }, { color: "#eab308" }, { color: "#ef4444" }].map((c, i) => (
                    <Cell key={i} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3 flex-1">
              {[
                { label: "Positive (4-5★)", count: data?.positiveCount, color: "#22c55e" },
                { label: "Neutral (3★)", count: data?.neutralCount, color: "#eab308" },
                { label: "Negative (1-2★)", count: data?.negativeCount, color: "#ef4444" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                    <span className="text-sm text-slate-600">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">{item.count}</span>
                    <span className="text-xs text-slate-500">
                      {data?.totalReviews > 0
                        ? Math.round((item.count / data.totalReviews) * 100) + "%"
                        : "0%"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
