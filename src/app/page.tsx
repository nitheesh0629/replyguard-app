"use client";

import Link from "next/link";
import { Shield, Star, Zap, MessageSquare, TrendingUp, Bell, ArrowRight, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";

const stats = [
  { label: "Reviews Monitored", value: "2.4M+" },
  { label: "Businesses Served", value: "8,200+" },
  { label: "AI Responses Sent", value: "340K+" },
  { label: "Avg. Response Time", value: "< 2 min" },
];

const features = [
  {
    icon: Bell,
    title: "Real-Time Alerts",
    desc: "Instant SMS & email notifications when a negative review drops. Never miss a 1-star review again.",
    color: "text-red-400",
    bg: "bg-red-50",
  },
  {
    icon: Zap,
    title: "AI Response Generator",
    desc: "GPT-4o drafts professional, business-type-aware responses in seconds. Approve with one tap.",
    color: "text-indigo-400",
    bg: "bg-indigo-50",
  },
  {
    icon: MessageSquare,
    title: "SMS Review Requests",
    desc: "Automatically text happy customers to leave a review. Boost your 5-star count effortlessly.",
    color: "text-cyan-400",
    bg: "bg-cyan-50",
  },
  {
    icon: TrendingUp,
    title: "Analytics Dashboard",
    desc: "Track ratings, sentiment trends, response rate, and review growth all from one beautiful dashboard.",
    color: "text-green-400",
    bg: "bg-green-50",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    features: ["1 location", "Review monitoring", "Dashboard analytics", "Email alerts"],
    cta: "Get Started Free",
    href: "/auth/register?plan=FREE",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$39",
    period: "per month",
    description: "For growing local businesses",
    features: [
      "Unlimited locations",
      "AI response generation",
      "SMS review requests",
      "Priority SMS alerts",
      "Sentiment analytics",
    ],
    cta: "Start Pro Trial",
    href: "/auth/register?plan=PRO",
    highlighted: true,
  },
  {
    name: "Agency",
    price: "$78",
    period: "per month",
    description: "For agencies managing clients",
    features: [
      "Up to 10 businesses",
      "Multi-location dashboard",
      "Client management",
      "White-label reports",
      "Priority support",
    ],
    cta: "Contact Agency Sales",
    href: "/auth/register?plan=AGENCY",
    highlighted: false,
  },
];

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ──── Nav ──────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl border-b border-slate-200/60 bg-slate-50/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-slate-900" />
            </div>
            <span className="font-bold text-lg">
              Reply<span className="text-indigo-400">Guard</span>{" "}
              <span className="text-xs font-semibold text-slate-500 ml-0.5">AI</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-500">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it Works</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
              Sign In
            </Link>
            <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* ──── Hero ─────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6 text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-800/50 text-indigo-400 text-xs font-semibold mb-8">
            <Zap className="w-3 h-3" />
            Powered by GPT-4o · Google & Yelp Reviews
          </div>

          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
            <span className="gradient-text glow-text">Guard Your</span>
            <br />
            <span className="text-slate-900">Online Reputation</span>
          </h1>

          <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-10">
            Monitor Google & Yelp reviews in real-time, get AI-crafted responses in seconds,
            and turn unhappy customers into loyal ones — automatically.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/auth/register" className="btn-primary text-base py-3 px-8 pulse-glow">
              Start Monitoring Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/dashboard" className="btn-secondary text-base py-3 px-8">
              View Live Demo
            </Link>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="glass-card px-4 py-4 text-center">
                <p className="text-2xl font-black gradient-text">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──── Features ─────────────────────────────────────── */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black mb-3">
              Everything you need to{" "}
              <span className="gradient-text">dominate reviews</span>
            </h2>
            <p className="text-slate-500 text-lg">One platform. All channels. Zero stress.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="glass-card p-6 hover:border-indigo-200 transition-all duration-300 group">
                <div className={`w-10 h-10 rounded-lg ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──── How It Works ─────────────────────────────────── */}
      <section id="how-it-works" className="py-20 px-6 bg-slate-50/40">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-black mb-4">
            From review to response in <span className="gradient-text">&lt; 60 seconds</span>
          </h2>
          <p className="text-slate-500 mb-12">Your AI-powered reputation team, on autopilot.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Review Posted", desc: "Customer posts a 2-star review on Google Reviews at 11 PM.", icon: Star },
              { step: "02", title: "You're Alerted", desc: "ReplyGuard detects it within 10 minutes and sends you an SMS + email alert.", icon: Bell },
              { step: "03", title: "AI Drafts Response", desc: "GPT-4o analyzes the complaint and drafts a professional, empathetic response. You approve in one tap.", icon: Zap },
            ].map((step) => (
              <div key={step.step} className="glass-card p-6 text-center">
                <div className="text-4xl font-black gradient-text mb-3">{step.step}</div>
                <step.icon className="w-6 h-6 text-indigo-400 mx-auto mb-3" />
                <h3 className="font-bold mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──── Pricing ──────────────────────────────────────── */}
      <section id="pricing" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black mb-3">
              Simple, <span className="gradient-text">transparent pricing</span>
            </h2>
            <p className="text-slate-500">No hidden fees. Cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`glass-card p-8 flex flex-col relative ${
                  plan.highlighted
                    ? "border-indigo-500/50 glow-purple"
                    : "border-slate-200"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-600 rounded-full text-xs font-bold text-white">
                    MOST POPULAR
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{plan.name}</h3>
                  <p className="text-slate-500 text-sm mb-4">{plan.description}</p>
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-black gradient-text">{plan.price}</span>
                    <span className="text-slate-500 mb-1 text-sm">/{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={plan.highlighted ? "btn-primary w-full justify-center" : "btn-secondary w-full justify-center"}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-slate-200 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-sm">ReplyGuard AI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 ReplyGuard AI. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
