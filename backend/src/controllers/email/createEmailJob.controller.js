import { emailQueue } from "../../queues/email.queue.js";
import HttpError from "../../_helpers/HttpError.js";

const createEmailJob = async (req, res, next) => {
  try {
    const { to, subject, text, html, reportJobId } = req.body ?? {};

    if (!Array.isArray(to) || !to.length) {
      throw new HttpError(400, "Recipients are required");
    }

    if (typeof subject !== "string" || !subject.trim()) {
      throw new HttpError(400, "Subject is required");
    }

    const recipients = [...new Set(to)];

    const jobs = await emailQueue.addBulk(
      recipients.map((email) => ({
        name: "send-email",
        data: {
          to: email,
          subject,
          text,
          html,
          reportJobId,
        },
      })),
    );

    res.status(202).json({
      jobIds: jobs.map((job) => job.id),
      status: "accepted",
    });
  } catch (error) {
    next(error);
  }
};

export default createEmailJob;
