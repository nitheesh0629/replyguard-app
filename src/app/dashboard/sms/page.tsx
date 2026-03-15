"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Send, Loader2, Phone, Building, CheckCircle, Clock } from "lucide-react";

interface SMSLog {
  id: string;
  toPhone: string;
  message: string;
  status: string;
  createdAt: string;
}

interface Business {
  id: string;
  name: string;
  googlePlaceId?: string;
}

export default function SMSCenterPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [logs, setLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    businessId: "",
    customerName: "",
    customerPhone: "",
    reviewLink: "",
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/business")
      .then((r) => r.json())
      .then((d) => {
        setBusinesses(d.businesses || []);
        if (d.businesses?.[0]) setForm((f) => ({ ...f, businessId: d.businesses[0].id }));
      });
    fetch("/api/sms/send-review-request")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const res = await fetch("/api/sms/send-review-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Failed to send SMS");
    } else {
      setSuccess(true);
      setForm((f) => ({ ...f, customerName: "", customerPhone: "" }));
      // Reload logs
      fetch("/api/sms/send-review-request")
        .then((r) => r.json())
        .then((d) => setLogs(d.logs || []));
    }
    setLoading(false);
  };

  const selectedBusiness = businesses.find((b) => b.id === form.businessId);
  const googleLink = selectedBusiness?.googlePlaceId
    ? `https://search.google.com/local/writereview?placeid=${selectedBusiness.googlePlaceId}`
    : "";

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">SMS Center</h1>
        <p className="text-slate-500 text-sm mt-0.5">Request reviews from happy customers via SMS</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Send Form */}
        <div className="glass-card p-6">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
            <Send className="w-4 h-4 text-indigo-400" />
            Send Review Request
          </h2>

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-500/20 text-green-400 text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              SMS sent successfully!
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Business</label>
              <select
                className="input-field"
                value={form.businessId}
                onChange={(e) => setForm({ ...form, businessId: e.target.value })}
                required
              >
                <option value="">Select business...</option>
                {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Customer Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="Sarah Johnson"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Customer Phone</label>
              <input
                type="tel"
                className="input-field"
                placeholder="+1 555 000 0000"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Review Link (optional)</label>
              <input
                type="url"
                className="input-field"
                placeholder={googleLink || "https://g.page/r/..."}
                value={form.reviewLink}
                onChange={(e) => setForm({ ...form, reviewLink: e.target.value })}
              />
              {googleLink && (
                <p className="text-xs text-slate-500 mt-1">Auto-using Google link for this business</p>
              )}
            </div>

            {/* SMS Preview */}
            {form.customerName && form.businessId && (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 mb-2">📱 SMS Preview</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hi {form.customerName}! Thanks for visiting {selectedBusiness?.name || "our business"} today.
                  We'd love your feedback. Please take a moment to leave us a review here:{" "}
                  <span className="text-indigo-400">{form.reviewLink || googleLink || "[review link]"}</span>
                </p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {loading ? "Sending..." : "Send Review Request"}
            </button>
          </form>
        </div>

        {/* SMS Log */}
        <div className="glass-card p-6">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            Recent SMS Sent
          </h2>

          {logs.length === 0 ? (
            <div className="text-center py-10">
              <MessageSquare className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No SMS sent yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="p-3 rounded-lg bg-white border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-sm font-medium text-slate-900">{log.toPhone}</span>
                    </div>
                    <span className={`badge ${log.status === "SENT" ? "badge-positive" : "badge-negative"}`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{log.message}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
