import FeeStructure from '../models/FeeStructure.js';
import FeePayment from '../models/FeePayment.js';
import Student from '../models/Student.js';
import AcademicSession from '../models/AcademicSession.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { buildQuery, paginate } from '../utils/apiFeatures.js';

async function generateReceiptNumber() {
  const year = new Date().getFullYear();
  const prefix = `VPS-${year}-`;
  const last = await FeePayment.findOne(
    { receiptNumber: { $regex: `^${prefix}` } },
    { receiptNumber: 1 }
  ).sort({ receiptNumber: -1 });
  const seq = last ? parseInt(last.receiptNumber.split('-')[2], 10) + 1 : 1;
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

export const listFeeStructures = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.session) filter.session = req.query.session;
  if (req.query.program) filter.program = req.query.program;
  if (req.query.feeType) filter.feeType = req.query.feeType;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  const { items, pagination } = await paginate(FeeStructure, filter, req.query, [{ path: 'session', select: 'name' }]);
  ok(res, { data: items, pagination });
});

export const getFeeStructure = asyncHandler(async (req, res) => {
  const doc = await FeeStructure.findById(req.params.id).populate('session', 'name');
  if (!doc) { const e = new Error('Fee structure not found'); e.status = 404; throw e; }
  ok(res, { data: doc });
});

export const createFeeStructure = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.session) {
    const active = await AcademicSession.findOne({ isActive: true });
    if (active) payload.session = active._id;
  }
  const doc = await FeeStructure.create(payload);
  ok(res, { status: 201, message: 'Fee structure created', data: doc });
});

export const updateFeeStructure = asyncHandler(async (req, res) => {
  const doc = await FeeStructure.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) { const e = new Error('Fee structure not found'); e.status = 404; throw e; }
  ok(res, { message: 'Fee structure updated', data: doc });
});

export const deleteFeeStructure = asyncHandler(async (req, res) => {
  const doc = await FeeStructure.findByIdAndDelete(req.params.id);
  if (!doc) { const e = new Error('Fee structure not found'); e.status = 404; throw e; }
  ok(res, { message: 'Fee structure deleted' });
});

export const listFeePayments = asyncHandler(async (req, res) => {
  const filter = buildQuery(req.query, []);
  if (req.query.student) filter.student = req.query.student;
  if (req.query.session) filter.session = req.query.session;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.feeType) filter.feeType = req.query.feeType;
  if (req.query.month) filter.month = req.query.month;
  if (req.query.year) filter.year = Number(req.query.year);
  const { items, pagination } = await paginate(FeePayment, filter, req.query, [
    { path: 'student', select: 'studentName admissionNumber program section' },
    { path: 'session', select: 'name' },
    { path: 'paidBy', select: 'name email' }
  ]);
  ok(res, { data: items, pagination });
});

export const getFeePayment = asyncHandler(async (req, res) => {
  const doc = await FeePayment.findById(req.params.id)
    .populate('student', 'studentName admissionNumber program section parentName phone')
    .populate('parent', 'fatherName motherName fatherPhone')
    .populate('session', 'name')
    .populate('paidBy', 'name email');
  if (!doc) { const e = new Error('Fee payment not found'); e.status = 404; throw e; }
  ok(res, { data: doc });
});

export const createFeePayment = asyncHandler(async (req, res) => {
  const allowed = ['student', 'session', 'feeStructure', 'feeType', 'month', 'year',
    'baseAmount', 'discount', 'discountReason', 'scholarship', 'lateFee',
    'amountPaid', 'paymentDate', 'paymentMode', 'chequeNumber', 'transactionId', 'notes'];
  const payload = Object.fromEntries(allowed.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));

  if (!payload.student) { const e = new Error('Student is required'); e.status = 400; throw e; }
  const numericFields = ['baseAmount', 'discount', 'scholarship', 'lateFee', 'amountPaid'];
  for (const key of numericFields) {
    if (payload[key] !== undefined && (!Number.isFinite(Number(payload[key])) || Number(payload[key]) < 0)) {
      const e = new Error(`${key} must be a valid non-negative amount`);
      e.status = 400;
      throw e;
    }
  }
  if (payload.baseAmount === undefined) {
    const e = new Error('Base amount is required');
    e.status = 400;
    throw e;
  }
  const calculatedTotal = Number(payload.baseAmount) - Number(payload.discount || 0)
    - Number(payload.scholarship || 0) + Number(payload.lateFee || 0);
  if (calculatedTotal < 0 || Number(payload.amountPaid || 0) > calculatedTotal) {
    const e = new Error('Discounts cannot exceed the fee and amount paid cannot exceed the total');
    e.status = 400;
    throw e;
  }
  const student = await Student.findById(payload.student, 'parent');
  if (!student) { const e = new Error('Student not found'); e.status = 404; throw e; }
  if (!payload.parent && student.parent) payload.parent = student.parent;

  if (!payload.session) {
    const active = await AcademicSession.findOne({ isActive: true });
    if (active) payload.session = active._id;
  }
  if (!payload.session) { const e = new Error('An active academic session is required'); e.status = 400; throw e; }

  payload.receiptNumber = await generateReceiptNumber();
  payload.paidBy = req.admin._id;
  const doc = await FeePayment.create(payload);
  ok(res, { status: 201, message: 'Payment recorded', data: doc });
});

export const updateFeePayment = asyncHandler(async (req, res) => {
  // Receipt identity, student, session and calculated totals are immutable here.
  // A payment adjustment can change only payment transaction details.
  const editable = ['amountPaid', 'paymentDate', 'paymentMode', 'chequeNumber', 'transactionId', 'notes'];
  const doc = await FeePayment.findById(req.params.id);
  if (!doc) { const e = new Error('Fee payment not found'); e.status = 404; throw e; }

  for (const key of editable) {
    if (req.body[key] !== undefined) doc[key] = req.body[key];
  }
  if (!Number.isFinite(Number(doc.amountPaid)) || doc.amountPaid < 0 || doc.amountPaid > doc.totalAmount) {
    const e = new Error('Amount paid must be between 0 and the total fee amount');
    e.status = 400;
    throw e;
  }
  await doc.save();
  ok(res, { message: 'Fee payment updated', data: doc });
});

export const deleteFeePayment = asyncHandler(async (req, res) => {
  const doc = await FeePayment.findByIdAndDelete(req.params.id);
  if (!doc) { const e = new Error('Fee payment not found'); e.status = 404; throw e; }
  ok(res, { message: 'Fee payment deleted' });
});

export const studentFeeSummary = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const payments = await FeePayment.find({ student: studentId }).populate('session', 'name').sort('-createdAt');
  const totalPaid = payments.filter(p => ['Paid', 'Partial'].includes(p.status)).reduce((s, p) => s + p.amountPaid, 0);
  const totalBalance = payments.reduce((s, p) => s + (p.balance || 0), 0);
  ok(res, { data: { payments, totalPaid, totalBalance } });
});

export const monthlyCollection = asyncHandler(async (req, res) => {
  const year = Number(req.query.year || new Date().getFullYear());
  const session = req.query.session;
  const filter = { year, status: { $in: ['Paid', 'Partial'] } };
  if (session) filter.session = session;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const agg = await FeePayment.aggregate([
    { $match: filter },
    { $group: { _id: '$month', total: { $sum: '$amountPaid' }, count: { $sum: 1 } } }
  ]);
  const result = months.map(month => {
    const found = agg.find(item => item._id === month);
    return { month, total: found?.total || 0, count: found?.count || 0 };
  });
  ok(res, { data: result });
});
