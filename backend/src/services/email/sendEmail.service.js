import transporterService from "./transporter.service.js";
import config from "../../_config/config.js";

const sendEmail = async ({
  to,
  subject,
  text,
  html,
  attachments = [],
  cc,
  bcc,
}) => {
  const result = await transporterService.sendMail({
    from: config.smtp.from,
    to,
    subject,
    text,
    html,
    attachments,
    cc,
    bcc,
  });

  return {
    messageId: result.messageId,
    accepted: result.accepted,
    rejected: result.rejected,
  };
};

export default sendEmail;
