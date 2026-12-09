import getAllPersonalService from "../../services/personal/getAllPersonal.service.js";

export default async (req, res, next) => {
  try {
    const data = await getAllPersonalService();
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
