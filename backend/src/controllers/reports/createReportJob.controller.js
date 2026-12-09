import { reportQueue } from "../../queues/report.queue.js";
import HttpError from "../../_helpers/HttpError.js";

const createReportJob = async (req, res, next) => {
  try {
    if (!req.body.reportType) {
      throw new HttpError(400, "Report type is required");
    }
    const job = await reportQueue.add("generate-report", req.body);

    res.status(202).json({
      jobId: job.id,
      status: "accepted",
    });
  } catch (error) {
    next(error);
  }
};

export default createReportJob;
