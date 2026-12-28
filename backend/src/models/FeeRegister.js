import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  sheetRow: Number,
  sheetAdmissionNumber: { type: String, default: null },
  admissionNumber: { type: String, default: null, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
  studentName: { type: String, required: true },
  class: { type: String, default: null },
  dateOfBirth: { type: Date, default: null },
  parentGuardian: { type: String, default: null },
  mobileNumber: { type: String, default: null },
  remarks: { type: String, default: null },
  totalFees: { type: mongoose.Schema.Types.Mixed, default: null },
  feesPaid: { type: mongoose.Schema.Types.Mixed, default: null },
  registrationFee: { type: mongoose.Schema.Types.Mixed, default: null },
  admissionFee: { type: mongoose.Schema.Types.Mixed, default: null },
  term1Fee: { type: mongoose.Schema.Types.Mixed, default: null },
  term2Fee: { type: mongoose.Schema.Types.Mixed, default: null },
  term3Fee: { type: mongoose.Schema.Types.Mixed, default: null },
  feesDue: { type: mongoose.Schema.Types.Mixed, default: null },
  source: String,
  importBatch: String
}, { timestamps: true, collection: 'feeRegisters' });

schema.index({ sheetRow: 1 }, { unique: true, sparse: true });
export default mongoose.model('FeeRegister', schema);
