import path from "path";

const rootDir = process.cwd();
const filesDir = process.env.FILES_DIR || "daten";
const reportsDir = process.env.REPORTS_DIR || "reports";
const dbDir = process.env.DB_DIR || "db_daten";
const ldap = process.env.LDAP_URL || "";
const ldapDomain = process.env.LDAP_DOMAIN || "";
const baseDn = process.env.BASE_DN || "";
const jwtKey = process.env.JWT_KEY || "mySecret";
const smtp = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 25),
  secure: process.env.SMTP_SECURE === "true",
  from: process.env.SMTP_FROM,
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
};

const config = {
  filesDir: path.resolve(rootDir, filesDir),
  reportsDir: path.resolve(rootDir, reportsDir),
  dbDir: path.resolve(rootDir, dbDir),
  ldap,
  ldapDomain,
  baseDn,
  jwtKey,
  smtp,
};
export default config;
