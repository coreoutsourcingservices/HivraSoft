import "dotenv/config";
import { createServer } from "node:http";

import app from "./app";
import connectDatabase from "./config/database";
import { initializeCloudinarySettings } from "./services/cloudinary-settings.service";
import { initializeLiveDashboardDataSource } from "./services/dashboard-data-source.service";
import { initializeFaqs } from "./services/faq.service";
import { startReminderScheduler } from "./services/reminder.service";
import { startTrashCleanupScheduler } from "./services/admin-trash.service";
import { startNotificationScheduleWorker } from "./services/notification-schedule.service";
import {
  ensureProductColorIds,
  removeLegacyProductSlugIndex,
} from "./services/product-migration.service";

const PORT = Number(process.env.PORT || 5000);
let ready = false;

// Hostinger requires the listener before asynchronous database initialization.
const server = createServer((req, res) => {
  if (!ready) {
    res.writeHead(503, { "Content-Type": "application/json", "Retry-After": "5" });
    res.end(JSON.stringify({ success: false, message: "Backend is starting" }));
    return;
  }
  app(req, res);
});
server.listen(PORT);

const startServer = async () => {
  try {
    console.log("🚀 Backend starting...");

    await connectDatabase();
    await initializeLiveDashboardDataSource();
    await initializeFaqs();
    await initializeCloudinarySettings();

    const removedLegacySlugIndex = await removeLegacyProductSlugIndex();
    if (removedLegacySlugIndex) {
      console.log(
        "✅ Removed obsolete products.slug_1 index; product SEO slugs remain in colors[].slugProduct."
      );
    }

    const migratedProducts = await ensureProductColorIds();
    if (migratedProducts > 0) {
      console.log(`✅ Added stable color IDs to ${migratedProducts} product(s).`);
    }

    startReminderScheduler();
    startTrashCleanupScheduler();
    startNotificationScheduleWorker();

    ready = true;
      console.log(
        `✅ HivraSoft backend running on http://localhost:${PORT}`
      );
  } catch (error) {
    console.error("❌ Server startup failed:");
    console.error(error);

    process.exit(1);
  }
};

startServer();
