import Admission from '../models/Admission.js';
import Enquiry from '../models/Enquiry.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { list, getOne, remove } from './factoryController.js';

export const createAdmission = asyncHandler(async (req, res) => {
  // Public callers may submit only application fields. Review and conversion
  // metadata is always controlled by authenticated staff.
  const payload = {
    studentName: req.body.studentName,
    parentName: req.body.parentName,
    phone: req.body.phone,
    ...(req.body.email ? { email: req.body.email } : {}),
    age: req.body.age,
    program: req.body.program,
    ...(req.body.message ? { message: req.body.message } : {})
  };
  const doc = await Admission.create({ ...payload, status: 'Pending' });

  Enquiry.findOneAndUpdate(
    { phone: payload.phone },
    {
      name: `${payload.studentName} / ${payload.parentName}`,
      phone: payload.phone,
      email: payload.email || '',
      program: payload.program || 'General',
      message: payload.message || '',
      status: 'New'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).catch(() => {});

  ok(res, {
    status: 201,
    message: 'Admission enquiry submitted successfully',
    data: { id: doc._id, status: doc.status }
  });
});

export const listAdmissions = list(Admission, ['studentName', 'parentName', 'phone']);
export const getAdmission = getOne(Admission);
export const deleteAdmission = remove(Admission);

export const updateAdmissionStatus = asyncHandler(async (req, res) => {
  const { status, notes, waitingListNo } = req.body;
  const update = {
    status,
    ...(notes !== undefined ? { notes } : {}),
    reviewedBy: req.admin._id,
    reviewedAt: new Date()
  };

  if (status === 'Waiting' && waitingListNo) {
    update.waitingListNo = waitingListNo;
  } else if (status === 'Waiting') {
    const lastWaiting = await Admission.findOne({ status: 'Waiting' })
      .sort('-waitingListNo').select('waitingListNo').lean();
    update.waitingListNo = (lastWaiting?.waitingListNo || 0) + 1;
  }

  const doc = await Admission.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true
  }).populate('reviewedBy', 'name email');

  if (!doc) {
    const e = new Error('Admission not found');
    e.status = 404;
    throw e;
  }
  ok(res, { message: `Admission status changed to ${status}`, data: doc });
});
