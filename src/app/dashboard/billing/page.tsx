"use client";

import { useEffect, useState } from "react";
import { CreditCard, CheckCircle, Zap, Building, ArrowRight, Loader2 } from "lucide-react";

const PLANS = [
  {
    id: "FREE",
    name: "Free",
    price: "$0",
    period: "forever",
    color: "slate",
    features: ["1 location", "Review monitoring", "Dashboard analytics", "Email alerts"],
  },
  {
    id: "PRO",
    name: "Pro",
    price: "$39",
    period: "per month",
    color: "indigo",
    features: ["Unlimited locations", "AI response generation", "SMS review requests", "Priority SMS alerts", "Sentiment analytics"],
  },
  {
    id: "AGENCY",
    name: "Agency",
    price: "$78",
    period: "per month",
    color: "purple",
    features: ["Up to 10 businesses", "Multi-location dashboard", "Client management", "Priority support"],
  },
];

export default function BillingPage() {
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing/subscribe")
      .then((r) => r.json())
      .then((d) => { setSubscription(d.subscription); setLoading(false); });
  }, []);

  const handleUpgrade = async (plan: string) => {
    setUpgrading(plan);
    const res = await fetch("/api/billing/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed to start subscription");
      setUpgrading(null);
      return;
    }

    // Load Razorpay checkout
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      const rzp = new (window as any).Razorpay({
        key: data.razorpayKeyId,
        subscription_id: data.subscriptionId,
        name: "ReplyGuard AI",
        description: `${plan} Plan — Monthly Subscription`,
        theme: { color: "#6366f1" },
        handler: function () {
          // Razorpay webhook will handle plan activation
          window.location.reload();
        },
      });
      rzp.open();
    };
    document.body.appendChild(script);
    setUpgrading(null);
  };

  const currentPlan = subscription?.plan || "FREE";

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Billing & Plans</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your subscription and usage</p>
      </div>

      {/* Current Plan Banner */}
      {!loading && (
        <div className="glass-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Current Plan: {currentPlan}</p>
              <p className="text-sm text-slate-500">
                Status:{" "}
                <span className={`font-semibold ${
                  subscription?.status === "ACTIVE" ? "text-green-400" : "text-yellow-400"
                }`}>
                  {subscription?.status || "FREE"}
                </span>
                {subscription?.currentPeriodEnd && (
                  <span className="ml-2 text-slate-500">
                    · Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </span>
                )}
              </p>
            </div>
          </div>
          {currentPlan !== "FREE" && (
            <span className="badge badge-positive">Active Subscription</span>
          )}
        </div>
      )}

      {/* Plan cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          const isHigher =
            (currentPlan === "FREE" && plan.id !== "FREE") ||
            (currentPlan === "PRO" && plan.id === "AGENCY");

          return (
            <div
              key={plan.id}
              className={`glass-card p-6 flex flex-col relative ${
                isCurrent ? "border-indigo-300 glow-purple" : ""
              }`}
            >
              {isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-indigo-600 rounded-full text-xs font-bold text-white whitespace-nowrap">
                  CURRENT PLAN
                </div>
              )}

              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  {plan.id === "AGENCY" ? (
                    <Building className="w-4 h-4 text-purple-400" />
                  ) : (
                    <Zap className="w-4 h-4 text-indigo-400" />
                  )}
                  <h3 className="font-bold text-slate-900 text-lg">{plan.name}</h3>
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-black gradient-text">{plan.price}</span>
                  <span className="text-slate-500 text-sm mb-1">/{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className="text-center text-sm text-slate-500 py-2">✓ Active</div>
              ) : isHigher ? (
                <button
                  onClick={() => plan.id !== "FREE" && handleUpgrade(plan.id)}
                  disabled={upgrading === plan.id}
                  className="btn-primary w-full justify-center text-sm"
                >
                  {upgrading === plan.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  Upgrade to {plan.name}
                </button>
              ) : (
                <div className="text-center text-sm text-slate-600 py-2">
                  {plan.id === "FREE" ? "Downgrade not available" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* FAQ */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-slate-900 mb-4">Billing FAQ</h2>
        <div className="space-y-4">
          {[
            { q: "When am I charged?", a: "Subscriptions renew monthly on the same day you signed up. Payments processed via Razorpay." },
            { q: "Can I cancel anytime?", a: "Yes. Cancel from your Razorpay dashboard. You'll retain access until the end of your billing period." },
            { q: "Is there a free trial?", a: "Yes — Pro and Agency plans come with a 14-day free trial. No credit card required for Free plan." },
          ].map((item) => (
            <div key={item.q}>
              <p className="font-semibold text-sm text-slate-900 mb-1">{item.q}</p>
              <p className="text-sm text-slate-500">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
