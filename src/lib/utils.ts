import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRating(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

export function sentimentColor(label: string): string {
  switch (label) {
    case "POSITIVE":
      return "text-green-400";
    case "NEUTRAL":
      return "text-yellow-400";
    case "NEGATIVE":
      return "text-orange-400";
    case "VERY_NEGATIVE":
      return "text-red-500";
    default:
      return "text-slate-500";
  }
}

export function urgencyBadge(score: number): {
  label: string;
  color: string;
} {
  if (score >= 80) return { label: "CRITICAL", color: "bg-red-600" };
  if (score >= 60) return { label: "HIGH", color: "bg-orange-500" };
  if (score >= 40) return { label: "MEDIUM", color: "bg-yellow-500" };
  return { label: "LOW", color: "bg-green-600" };
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function planPrice(plan: string): string {
  switch (plan) {
    case "PRO":
      return "$39";
    case "AGENCY":
      return "$78";
    default:
      return "Free";
  }
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + "..." : str;
}
