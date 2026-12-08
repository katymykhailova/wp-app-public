import { Router } from "express";
import createReportJob from "../controllers/reports/createReportJob.controller.js";

const router = Router();

router.post("/create-report-job", createReportJob);

export default router;
