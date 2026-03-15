import cron from "node-cron";
import { runReviewFetcherJob } from "./reviewFetcher.job";

// Review fetch: every 10 minutes
cron.schedule("*/10 * * * *", async () => {
  try {
    await runReviewFetcherJob();
  } catch (err) {
    console.error("[Scheduler] ReviewFetcher error:", err);
  }
});

console.log("[Scheduler] ReplyGuard AI background jobs started");
console.log("[Scheduler] ReviewFetcher: every 10 minutes");

// Keep process alive
process.on("SIGTERM", () => {
  console.log("[Scheduler] Received SIGTERM, shutting down gracefully");
  process.exit(0);
});
