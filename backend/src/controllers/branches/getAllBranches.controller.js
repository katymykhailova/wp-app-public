import fsPromises from "fs/promises";
import config from "../../_config/config.js";

const BASE_DIR = config.dbDir;

export default async (req, res, next) => {
  try {
    const data = await fsPromises.readFile(BASE_DIR + "/branches.json", "utf8");

    const jsonData = JSON.parse(data);
    res.status(200).json(jsonData);
  } catch (error) {
    next(error);
  }
};
