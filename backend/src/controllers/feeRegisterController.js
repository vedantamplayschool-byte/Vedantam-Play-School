import FeeRegister from '../models/FeeRegister.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

const fields = ['admissionNumber','studentName','class','dateOfBirth','parentGuardian','mobileNumber','remarks','totalFees','feesPaid','registrationFee','admissionFee','term1Fee','term2Fee','term3Fee','feesDue'];
const pick = body => Object.fromEntries(fields.filter(key => body[key] !== undefined).map(key => [key, body[key] === '' ? null : body[key]]));

export const listFeeRegister = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 200, 500);
  const items = await FeeRegister.find({}).sort({ sheetRow: 1, studentName: 1 }).limit(limit).lean();
  ok(res, { data: items, pagination: { total: await FeeRegister.countDocuments({}), limit } });
});

export const createFeeRegister = asyncHandler(async (req, res) => {
  if (!String(req.body.studentName || '').trim()) return res.status(400).json({ success: false, message: 'Student name is required' });
  const last = await FeeRegister.findOne({}).sort({ sheetRow: -1 }).select('sheetRow').lean();
  const item = await FeeRegister.create({ ...pick(req.body), studentName: String(req.body.studentName).trim(), sheetRow: (last?.sheetRow || 0) + 1, source: 'admin-entry' });
  ok(res, { data: item }, 201);
});

export const updateFeeRegister = asyncHandler(async (req, res) => {
  if (req.body.studentName !== undefined && !String(req.body.studentName || '').trim()) return res.status(400).json({ success: false, message: 'Student name is required' });
  const item = await FeeRegister.findByIdAndUpdate(req.params.id, { $set: pick(req.body) }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: 'Fee record not found' });
  ok(res, { data: item });
});
