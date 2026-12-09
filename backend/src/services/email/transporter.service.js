import nodemailer from "nodemailer";
import config from "../../_config/config.js";

const { host, port, secure, user, password } = config.smtp;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  ...(user && {
    auth: {
      user,
      pass: password,
    },
  }),
});

export default transporter;
