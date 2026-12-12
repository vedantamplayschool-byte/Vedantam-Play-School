import Student from '../models/Student.js';
import TeacherAttendance from '../models/TeacherAttendance.js';
import StudentAttendance from '../models/StudentAttendance.js';
import Homework from '../models/Homework.js';
import LeaveRequest from '../models/LeaveRequest.js';
import AcademicSession from '../models/AcademicSession.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

const todayRange = () => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(); end.setHours(23, 59, 59, 999);
  return { start, end };
};

/* A missing class assignment must never grant access to every student. */
const assignedStudentIds = async (teacher, activeSession) => {
  if (!activeSession || !teacher?.assignedProgram) return [];
  const filter = { isActive: true, session: activeSession._id, program: teacher.assignedProgram };
  if (teacher.assignedSection) filter.section = teacher.assignedSection;
  return Student.distinct('_id', filter);
};

const assertHomeworkAssignment = (teacher, program, section) => {
  if (!teacher?.assignedProgram) {
    const e = new Error('Your account has no assigned program. Contact the school administrator.');
    e.status = 403;
    throw e;
  }
  if (!program) {
    const e = new Error('A program is required to create homework');
    e.status = 400;
    throw e;
  }
  if (teacher.assignedProgram && program !== teacher.assignedProgram) {
    const e = new Error('You can only manage homework for your assigned program');
    e.status = 403;
    throw e;
  }
  if (teacher.assignedSection && section !== teacher.assignedSection) {
    const e = new Error('You can only manage homework for your assigned section');
    e.status = 403;
    throw e;
  }
};

export const teacherDashboard = asyncHandler(async (req, res) => {
  const teacher = req.teacher;
  const { start, end } = todayRange();
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const studentIds = await assignedStudentIds(teacher, activeSession);

  const [todayTA, pendingLeaves, todayHomework, myTodayAttendance, recentStudents] = await Promise.all([
    studentIds.length ? StudentAttendance.aggregate([
      { $match: { student: { $in: studentIds }, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]) : Promise.resolve([]),
    LeaveRequest.countDocuments({ teacher: teacher._id, status: 'Pending' }),
    Homework.countDocuments({ teacher: teacher._id, dueDate: { $gte: start, $lte: end }, isActive: true }),
    TeacherAttendance.findOne({ teacher: teacher._id, date: { $gte: start, $lte: end } }).lean(),
    studentIds.length ? Student.find({ _id: { $in: studentIds } })
      .select('studentName admissionNumber program section photoUrl phone emergencyContact bloodGroup')
      .sort('-createdAt').limit(5).lean() : Promise.resolve([])
  ]);

  const attSummary = { Present: 0, Absent: 0, Late: 0, Leave: 0, Holiday: 0 };
  todayTA.forEach(row => { if (attSummary[row._id] !== undefined) attSummary[row._id] = row.count; });

  ok(res, { data: {
    teacher: {
      name: teacher.name, employeeId: teacher.employeeId, designation: teacher.designation,
      photoUrl: teacher.photoUrl, assignedProgram: teacher.assignedProgram,
      assignedSection: teacher.assignedSection, mustChangePassword: teacher.mustChangePassword
    },
    activeSession, totalStudents: studentIds.length, todayAttendance: attSummary,
    pendingLeaves, todayHomework, myTodayAttendance, recentStudents
  } });
});

export const myStudents = asyncHandler(async (req, res) => {
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const ids = await assignedStudentIds(req.teacher, activeSession);
  const students = ids.length ? await Student.find({ _id: { $in: ids } })
    .sort('rollNumber studentName')
    .select('studentName program section rollNumber admissionNumber photoUrl phone emergencyContact bloodGroup')
    .lean() : [];
  ok(res, { data: students });
});

export const listHomework = asyncHandler(async (req, res) => {
  const filter = { teacher: req.teacher._id, isActive: true };
  if (req.query.program) filter.program = req.query.program;
  const items = await Homework.find(filter).sort('-dueDate').limit(50).populate('session', 'name').lean();
  ok(res, { data: items });
});

export const createHomework = asyncHandler(async (req, res) => {
  const teacher = req.teacher;
  const program = req.body.program || teacher.assignedProgram;
  const section = req.body.section || teacher.assignedSection;
  assertHomeworkAssignment(teacher, program, section);
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const doc = await Homework.create({
    program, section, subject: req.body.subject,
    title: req.body.title, description: req.body.description,
    dueDate: req.body.dueDate, teacher: teacher._id, session: activeSession?._id
  });
  ok(res, { status: 201, message: 'Homework created', data: doc });
});

export const updateHomework = asyncHandler(async (req, res) => {
  const teacher = req.teacher;
  const doc = await Homework.findOne({ _id: req.params.id, teacher: teacher._id });
  if (!doc) { const e = new Error('Homework not found'); e.status = 404; throw e; }

  const program = req.body.program ?? doc.program;
  const section = req.body.section ?? doc.section;
  assertHomeworkAssignment(teacher, program, section);

  for (const key of ['program', 'section', 'subject', 'title', 'description', 'dueDate', 'isActive']) {
    if (req.body[key] !== undefined) doc[key] = req.body[key];
  }
  await doc.save();
  ok(res, { message: 'Homework updated', data: doc });
});

export const deleteHomework = asyncHandler(async (req, res) => {
  const doc = await Homework.findOneAndDelete({ _id: req.params.id, teacher: req.teacher._id });
  if (!doc) { const e = new Error('Homework not found'); e.status = 404; throw e; }
  ok(res, { message: 'Homework deleted', data: doc });
});

export const listMyLeaveRequests = asyncHandler(async (req, res) => {
  const items = await LeaveRequest.find({ teacher: req.teacher._id }).sort('-date').limit(50).populate('approvedBy', 'name').lean();
  ok(res, { data: items });
});

export const createLeaveRequest = asyncHandler(async (req, res) => {
  const doc = await LeaveRequest.create({
    date: req.body.date, endDate: req.body.endDate, days: req.body.days,
    type: req.body.type, reason: req.body.reason, teacher: req.teacher._id
  });
  ok(res, { status: 201, message: 'Leave request submitted', data: doc });
});

export const todayStudentAttendance = asyncHandler(async (req, res) => {
  const { start, end } = todayRange();
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const ids = await assignedStudentIds(req.teacher, activeSession);
  const students = ids.length ? await Student.find({ _id: { $in: ids } })
    .select('studentName admissionNumber program section rollNumber photoUrl phone emergencyContact bloodGroup')
    .sort('rollNumber studentName').lean() : [];
  const attendance = students.length ? await StudentAttendance.find({
    student: { $in: students.map(student => student._id) },
    date: { $gte: start, $lte: end }
  }).lean() : [];
  const attMap = {};
  attendance.forEach(item => { attMap[String(item.student)] = item.status; });
  ok(res, { data: students.map(student => ({ ...student, attendanceStatus: attMap[String(student._id)] || null })) });
});
