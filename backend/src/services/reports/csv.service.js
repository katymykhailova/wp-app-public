import fsPromises from "fs/promises";
import path from "node:path";
import config from "../../_config/config.js";

const REPORTS_DIR = path.resolve(config.reportsDir);

const exportToCsv = async (data, fileName) => {
  if (!data.length) {
    throw new Error("No data to export");
  }

  const headers = Object.keys(data[0]);

  const escapeCsvValue = (value) => {
    if (value === null || value === undefined) return "";

    const stringValue = String(value).replaceAll('"', '""');

    return `"${stringValue}"`;
  };

  const rows = [
    headers.map(escapeCsvValue).join(";"),
    ...data.map((row) =>
      headers.map((header) => escapeCsvValue(row[header])).join(";"),
    ),
  ];

  const csvContent = "\uFEFF" + rows.join("\r\n");

  const filePath = path.resolve(REPORTS_DIR, fileName);

  await fsPromises.writeFile(filePath, csvContent, "utf8");

  return {
    fileName,
    format: "csv",
  };
};

export { exportToCsv };
