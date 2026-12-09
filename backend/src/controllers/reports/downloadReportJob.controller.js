import path from "node:path";
import { reportQueue } from "../../queues/report.queue.js";
import HttpError from "../../_helpers/HttpError.js";
import config from "../../_config/config.js";
import getreportFileService from "../../services/reports/getReportFile.service.js";

const BASE_DIR = path.resolve(config.reportsDir);

const downloadReportJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const { fileName } = await getreportFileService(jobId);

    res.download(
      fileName,
      {
        root: BASE_DIR,
      },
      (error) => {
        if (error) next(error);
      },
    );
  } catch (error) {
    next(error);
  }
};

export default downloadReportJob;
