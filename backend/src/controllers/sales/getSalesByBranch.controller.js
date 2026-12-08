import getSalesByBranchService from "../../services/sales/getSalesByBranch.service.js";

export default async (req, res, next) => {
  try {
    const data = await getSalesByBranchService(req.query);

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
