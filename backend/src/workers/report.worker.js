import { Worker } from "bullmq";
import { createRedisConnection } from "../queues/connection.js";
import { exportToCsv } from "../services/reports/csv.service.js";

import getSalesByBranchService from "../services/sales/getSalesByBranch.service.js";

const connection = createRedisConnection({
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "reports",
  async (job) => {
    console.log("Processing job:", job.id);

    const { reportType, ...query } = job.data;

    switch (reportType) {
      case "sales-by-branch": {
        const report = await getSalesByBranchService(query);
        const fileName = `${reportType}-${job.id}.csv`;
        return await exportToCsv(report.data, fileName);
      }

      default:
        throw new Error(`Unknown report type: ${reportType}`);
    }
  },
  { connection },
);

worker.on("completed", (job, result) => {
  console.log("Job completed:", job.id, result);
});

worker.on("failed", (job, error) => {
  console.error("Job failed:", job?.id, error.message);
});

worker.on("error", (error) => {
  console.error("Worker error:", error);
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down worker...`);

  try {
    await worker.close();
    await connection.quit();

    console.log("Worker stopped successfully");
    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error);
    process.exit(1);
  }
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
