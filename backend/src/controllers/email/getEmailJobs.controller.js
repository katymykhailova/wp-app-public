import { emailQueue } from "../../queues/email.queue.js";
import HttpError from "../../_helpers/HttpError.js";

const getEmailJobs = async (req, res, next) => {
  try {
    const { jobIds } = req.body ?? {};

    if (!Array.isArray(jobIds) || !jobIds.length) {
      throw new HttpError(400, "Job IDs are required");
    }

    const jobs = await Promise.all(
      jobIds.map(async (jobId) => {
        const job = await emailQueue.getJob(jobId);

        if (!job) {
          return {
            jobId,
            status: "not_found",
          };
        }

        return {
          jobId: job.id,
          status: await job.getState(),
          progress: job.progress,
          result: job.returnvalue,
          failedReason: job.failedReason,
        };
      }),
    );

    res.status(200).json({ jobs });
  } catch (error) {
    next(error);
  }
};

export default getEmailJobs;
