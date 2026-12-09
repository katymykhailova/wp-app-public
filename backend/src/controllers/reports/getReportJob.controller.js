import { reportQueue } from "../../queues/report.queue.js";
import HttpError from "../../_helpers/HttpError.js";

const getReportJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await reportQueue.getJob(jobId);

    if (!job) {
      throw new HttpError(404, "Job not found");
    }

    const status = await job.getState();

    res.status(200).json({
      jobId: job.id,
      status,
      progress: job.progress,
      result: job.returnvalue,
      failedReason: job.failedReason,
    });
  } catch (error) {
    next(error);
  }
};

export default getReportJobStatus;
