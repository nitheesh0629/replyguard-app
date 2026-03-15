"use client";

import { useEffect, useState } from "react";
import { MapPin, Plus, Loader2, CheckCircle, X, Globe, Phone } from "lucide-react";

interface Location {
  id: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  isActive: boolean;
  googlePlaceId?: string;
  yelpBusinessId?: string;
  _count: { reviews: number };
}

interface Business {
  id: string;
  name: string;
  type: string;
  locations: { id: string; name: string }[];
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNewBusiness, setIsNewBusiness] = useState(false);
  const [newBusinessName, setNewBusinessName] = useState("");
  const [form, setForm] = useState({
    businessId: "",
    name: "",
    address: "",
    city: "",
    state: "",
    country: "US",
    timezone: "America/New_York",
    googlePlaceId: "",
    yelpBusinessId: "",
  });
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [locRes, bizRes] = await Promise.all([
      fetch("/api/location").then((r) => r.json()),
      fetch("/api/business").then((r) => r.json()),
    ]);
    const b = bizRes.businesses || [];
    setLocations(locRes.locations || []);
    setBusinesses(b);
    if (b.length > 0) {
      setForm((f) => ({ ...f, businessId: b[0].id }));
      setIsNewBusiness(false);
    } else {
      setIsNewBusiness(true);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    let finalBusinessId = form.businessId;

    if (isNewBusiness) {
      if (!newBusinessName.trim()) {
        setError("Please enter a business name");
        setSaving(false);
        return;
      }
      // Create the business first
      const bRes = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newBusinessName, type: "OTHER" }),
      });
      const bData = await bRes.json();
      if (!bRes.ok) {
        setError(bData.error || "Failed to create business");
        setSaving(false);
        return;
      }
      finalBusinessId = bData.business.id;
    }

    const res = await fetch("/api/location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, businessId: finalBusinessId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add location");
    } else {
      setShowForm(false);
      setNewBusinessName("");
      fetchData();
    }
    setSaving(false);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Locations</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage your monitored review locations</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Add Location
        </button>
      </div>

      {/* Add Location Form */}
      {showForm && (
        <div className="glass-card p-6 border border-indigo-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400" />
              Add New Location
            </h2>
            <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-900">
              <X className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5 flex justify-between">
                <span>Business</span>
                {businesses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsNewBusiness(!isNewBusiness)}
                    className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold"
                  >
                    {isNewBusiness ? "Select existing" : "+ Create new"}
                  </button>
                )}
              </label>
              {isNewBusiness ? (
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Acme Corp"
                  value={newBusinessName}
                  onChange={(e) => setNewBusinessName(e.target.value)}
                  required
                />
              ) : (
                <select
                  className="input-field"
                  value={form.businessId}
                  onChange={(e) => setForm({ ...form, businessId: e.target.value })}
                  required
                >
                  <option value="">Select business...</option>
                  {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Location Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Downtown Branch"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Address</label>
              <input
                type="text"
                className="input-field"
                placeholder="123 Main St"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">City</label>
              <input type="text" className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">State</label>
              <input type="text" className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Google Place ID</label>
              <input
                type="text"
                className="input-field"
                placeholder="ChIJ..."
                value={form.googlePlaceId}
                onChange={(e) => setForm({ ...form, googlePlaceId: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Yelp Business ID</label>
              <input
                type="text"
                className="input-field"
                placeholder="business-name-city"
                value={form.yelpBusinessId}
                onChange={(e) => setForm({ ...form, yelpBusinessId: e.target.value })}
              />
            </div>

            <div className="md:col-span-2 flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary text-sm">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {saving ? "Adding..." : "Add Location"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Location list */}
      {loading ? (
        <div className="space-y-3">
          {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      ) : locations.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <MapPin className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-500 mb-4">No locations yet. Add your first location to start monitoring reviews.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus className="w-4 h-4" /> Add Your First Location
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <div key={loc.id} className="glass-card p-5 hover:border-indigo-200 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg ${loc.isActive ? "bg-green-50" : "bg-slate-50"} flex items-center justify-center`}>
                  <MapPin className={`w-4 h-4 ${loc.isActive ? "text-green-400" : "text-slate-500"}`} />
                </div>
                <span className={`badge ${loc.isActive ? "badge-positive" : "badge-neutral"}`}>
                  {loc.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">{loc.name}</h3>
              <p className="text-xs text-slate-500 mb-3">{loc.address}{loc.city ? `, ${loc.city}` : ""}{loc.state ? `, ${loc.state}` : ""}</p>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {loc._count.reviews} reviews
                </span>
                {loc.googlePlaceId && <span className="text-green-500">● Google</span>}
                {loc.yelpBusinessId && <span className="text-red-400">● Yelp</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
