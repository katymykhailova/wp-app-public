import { Queue } from "bullmq";
import { createRedisConnection } from "./connection.js";

const emailConnection = createRedisConnection({
  maxRetriesPerRequest: 1,
});

const emailQueue = new Queue("emails", {
  connection: emailConnection,
});

export { emailConnection, emailQueue };
