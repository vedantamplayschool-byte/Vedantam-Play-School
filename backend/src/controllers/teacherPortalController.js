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

/* Never interpret a missing class assignment as permission to see every child. */
const assignedStudentIds = async (teacher, activeSession) => {
  if (!teacher.assignedProgram && !teacher.assignedSection) return [];
  const filter = { isActive: true };
  if (teacher.assignedProgram) filter.program = teacher.assignedProgram;
  if (teacher.assignedSection) filter.section = teacher.assignedSection;
  if (activeSession) filter.session = activeSession._id;
  return Student.distinct('_id', filter);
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
      .sort('-createdAt').limit(5).lean() : Promise.resolve([])
  ]);

  const attSummary = { Present: 0, Absent: 0, Late: 0, Leave: 0, Holiday: 0 };
  todayTA.forEach(row => { if (attSummary[row._id] !== undefined) attSummary[row._id] = row.count; });

  ok(res, { data: {
    teacher: {
      name: teacher.name,
      employeeId: teacher.employeeId,
      designation: teacher.designation,
      photoUrl: teacher.photoUrl,
      assignedProgram: teacher.assignedProgram,
      assignedSection: teacher.assignedSection,
      mustChangePassword: teacher.mustChangePassword
    },
    activeSession,
    totalStudents: studentIds.length,
    todayAttendance: attSummary,
    pendingLeaves,
    todayHomework,
    myTodayAttendance,
    recentStudents
  } });
});

export const myStudents = asyncHandler(async (req, res) => {
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const ids = await assignedStudentIds(req.teacher, activeSession);
  const students = ids.length ? await Student.find({ _id: { $in: ids } })
    .sort('rollNumber studentName')
    .select('studentName program section rollNumber admissionNumber photoUrl')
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
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const doc = await Homework.create({
    title: req.body.title,
    description: req.body.description,
    program: req.body.program || req.teacher.assignedProgram,
    section: req.body.section || req.teacher.assignedSection,
    dueDate: req.body.dueDate,
    teacher: req.teacher._id,
    session: activeSession?._id
  });
  ok(res, { status: 201, message: 'Homework created', data: doc });
});

export const updateHomework = asyncHandler(async (req, res) => {
  const allowed = ['title', 'description', 'program', 'section', 'dueDate', 'isActive'];
  const changes = Object.fromEntries(allowed.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
  const doc = await Homework.findOneAndUpdate(
    { _id: req.params.id, teacher: req.teacher._id },
    changes,
    { new: true, runValidators: true }
  );
  if (!doc) { const e = new Error('Homework not found'); e.status = 404; throw e; }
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
    date: req.body.date,
    leaveType: req.body.leaveType,
    reason: req.body.reason,
    teacher: req.teacher._id
  });
  ok(res, { status: 201, message: 'Leave request submitted', data: doc });
});

export const todayStudentAttendance = asyncHandler(async (req, res) => {
  const { start, end } = todayRange();
  const activeSession = await AcademicSession.findOne({ isActive: true }).lean();
  const ids = await assignedStudentIds(req.teacher, activeSession);
  const students = ids.length ? await Student.find({ _id: { $in: ids } })
    .select('studentName admissionNumber program section rollNumber photoUrl')
    .sort('rollNumber studentName').lean() : [];

  const attendance = students.length ? await StudentAttendance.find({
    student: { $in: students.map(student => student._id) },
    date: { $gte: start, $lte: end }
  }).lean() : [];

  const attMap = {};
  attendance.forEach(item => { attMap[String(item.student)] = item.status; });
  ok(res, { data: students.map(student => ({
    ...student,
    attendanceStatus: attMap[String(student._id)] || null
  })) });
});
