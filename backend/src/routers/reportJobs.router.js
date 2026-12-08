import { Router } from "express";
import createReportJob from "../controllers/reports/createReportJob.controller.js";
import getReportJobStatus from "../controllers/reports/getReportJob.controller.js";

const router = Router();

router.post("/create-report-job", createReportJob);
router.get("/:jobId", getReportJobStatus);

export default router;
