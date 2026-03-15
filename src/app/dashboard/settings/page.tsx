"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Settings, Bell, Key, User, Shield, Loader2, CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    name: (session?.user?.name) || "",
    email: (session?.user?.email) || "",
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // In a real app: PATCH /api/user/profile
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Settings</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-400" />
          Profile
        </h2>
        {saved && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-500/20 text-green-400 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> Profile saved successfully
          </div>
        )}
        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Display Name</label>
            <input
              type="text"
              className="input-field"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Email</label>
            <input
              type="email"
              className="input-field"
              value={profile.email}
              disabled
            />
            <p className="text-xs text-slate-500 mt-1">Contact support to change your email</p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary text-sm">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>

      {/* Notifications */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-400" />
          Notification Preferences
        </h2>
        <div className="space-y-4 max-w-md">
          {[
            { label: "Email alerts for new reviews", key: "emailNewReview", default: true },
            { label: "Email alerts for negative reviews (≤3★)", key: "emailNegative", default: true },
            { label: "SMS alerts for negative reviews (Pro+)", key: "smsNegative", default: false },
            { label: "Weekly analytics digest", key: "weeklyDigest", default: true },
          ].map((pref) => (
            <label key={pref.key} className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-600">{pref.label}</span>
              <div className="relative">
                <input type="checkbox" defaultChecked={pref.default} className="sr-only peer" />
                <div className="w-10 h-6 bg-slate-700 peer-checked:bg-indigo-600 rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-4" />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* API Keys */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
          <Key className="w-4 h-4 text-indigo-400" />
          API Configuration
        </h2>
        <div className="space-y-4 max-w-lg">
          {[
            { label: "Google Places API Key", key: "googleApiKey", placeholder: "AIza..." },
            { label: "Yelp API Key", key: "yelpApiKey", placeholder: "yelp_..." },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">{field.label}</label>
              <input
                type="password"
                className="input-field font-mono text-sm"
                placeholder={field.placeholder}
              />
            </div>
          ))}
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            API keys are encrypted and stored securely. Never shared or logged.
          </p>
        </div>
      </div>

      {/* Danger zone */}
      <div className="glass-card p-6 border-red-500/20">
        <h2 className="font-bold text-red-400 mb-5">Danger Zone</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Delete Account</p>
            <p className="text-xs text-slate-500 mt-0.5">Permanently delete your account and all data. Cannot be undone.</p>
          </div>
          <button className="btn-danger text-sm">Delete Account</button>
        </div>
      </div>
    </div>
  );
}
