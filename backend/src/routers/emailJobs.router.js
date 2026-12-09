import { Router } from "express";
import createEmailJob from "../controllers/email/createEmailJob.controller.js";
import getEmailJob from "../controllers/email/getEmailJob.controller.js";
import getEmailJobs from "../controllers/email/getEmailJobs.controller.js";

const router = Router();

router.post("/", createEmailJob);
router.post("/status", getEmailJobs);
router.get("/:jobId", getEmailJob);

export default router;
