import path from "node:path";
import { reportQueue } from "../../queues/report.queue.js";
import HttpError from "../../_helpers/HttpError.js";
import config from "../../_config/config.js";

const BASE_DIR = path.resolve(config.reportsDir);

const getReportFile = async (jobId) => {
  const job = await reportQueue.getJob(jobId);

  if (!job) {
    throw new HttpError(404, "Job not found");
  }

  const status = await job.getState();

  if (status !== "completed") {
    throw new HttpError(409, "Report is not ready");
  }

  const fileName = job.returnvalue?.fileName;

  if (!fileName) {
    throw new HttpError(404, "Report file not found");
  }

  if (fileName !== path.basename(fileName)) {
    throw new HttpError(400, "Invalid file name");
  }

  return {
    fileName,
    filePath: path.join(BASE_DIR, fileName),
  };
};

export default getReportFile;
