import { Queue } from "bullmq";
import { createRedisConnection } from "./connection.js";

const reportConnection = createRedisConnection({
  maxRetriesPerRequest: 1,
});

const reportQueue = new Queue("reports", {
  connection: reportConnection,
});

export { reportConnection, reportQueue };
