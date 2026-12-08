import { Worker } from "bullmq";
import { createRedisConnection } from "../queues/connection.js";

const connection = createRedisConnection({
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "reports",
  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job name:", job.name);
    console.log("Job data:", job.data);

    await new Promise((resolve) => setTimeout(resolve, 5000));

    return {
      message: "Report generated successfully",
    };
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
