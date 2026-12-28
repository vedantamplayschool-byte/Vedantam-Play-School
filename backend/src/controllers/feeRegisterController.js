import FeeRegister from '../models/FeeRegister.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

export const listFeeRegister = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 200, 500);
  const items = await FeeRegister.find({})
    .sort({ sheetRow: 1, studentName: 1 })
    .limit(limit)
    .lean();
  ok(res, { data: items, pagination: { total: await FeeRegister.countDocuments({}), limit } });
});
