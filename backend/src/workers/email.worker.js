import { Worker } from "bullmq";
import { createRedisConnection } from "../queues/connection.js";
import sendEmailService from "../services/email/sendEmail.service.js";
import getReportFileSevice from "../services/reports/getReportFile.service.js";

const connection = createRedisConnection({
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "emails",
  async (job) => {
    console.log("Processing email job:", job.id);

    const { to, subject, text, html, cc, bcc, reportJobId } = job.data;

    const attachments = [];

    if (reportJobId) {
      const { fileName, filePath } = await getReportFileSevice(reportJobId);

      attachments.push({
        filename: fileName,
        path: filePath,
      });
    }

    return await sendEmailService({
      to,
      subject,
      text,
      html,
      cc,
      bcc,
      attachments,
    });
  },
  { connection },
);

worker.on("completed", (job, result) => {
  console.log("Email job completed:", job.id, result);
});

worker.on("failed", (job, error) => {
  console.error("Email job failed:", job?.id, error.message);
});

worker.on("error", (error) => {
  console.error("Email worker error:", error);
});

const shutdown = async (signal) => {
  console.log(`Received ${signal}. Shutting down email worker...`);

  try {
    await worker.close();
    await connection.quit();

    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error);
    process.exit(1);
  }
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
