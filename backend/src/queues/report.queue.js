import { Queue } from "bullmq";
import { createRedisConnection } from "./connection.js";

export const reportConnection = createRedisConnection({
  maxRetriesPerRequest: 1,
});

export const reportQueue = new Queue("reports", {
  connection: reportConnection,
});
