import fsPromises from "fs/promises";
import config from "../../_config/config.js";

const BASE_DIR = config.dbDir;

const getAllPersonal = async () => {
  const data = await fsPromises.readFile(BASE_DIR + "/personal.json", "utf8");
  const jsonData = JSON.parse(data);
  return jsonData;
};

export default getAllPersonal;
