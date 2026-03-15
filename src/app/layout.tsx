import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "ReplyGuard AI — AI-Powered Review Management",
  description:
    "Monitor Google & Yelp reviews, get AI-generated responses, and manage your online reputation — all from one dashboard.",
  keywords: ["review management", "Google reviews", "Yelp reviews", "AI responses", "local business"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
