import { User, Course, Enrollment, Payment } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES, PAYMENT_STATUS } from '../constants/index.js';

export async function getDashboardStats() {
  const [totalStudents, totalCourses, totalEnrollments, revenueAgg, recentPayments, recentStudents, popularCourses] =
    await Promise.all([
      User.countDocuments({ role: ROLES.STUDENT }),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Payment.aggregate([
        { $match: { status: PAYMENT_STATUS.SUCCESS } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.find({ status: PAYMENT_STATUS.SUCCESS })
        .populate('student', 'name email')
        .populate('course', 'title')
        .sort({ createdAt: -1 })
        .limit(5),
      User.find({ role: ROLES.STUDENT }).sort({ createdAt: -1 }).limit(5),
      Course.find().sort({ studentsCount: -1 }).limit(5).select('title studentsCount thumbnail rating'),
    ]);

  const totalRevenue = (revenueAgg[0]?.total || 0) / 100; // paise -> rupees

  return {
    totalStudents,
    totalCourses,
    totalEnrollments,
    totalRevenue,
    recentPayments,
    recentStudents,
    popularCourses,
  };
}

export async function listStudents({ page = 1, limit = 20, search }) {
  const filter = { role: ROLES.STUDENT };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [students, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const studentIds = students.map((s) => s._id);
  const enrollmentCounts = await Enrollment.aggregate([
    { $match: { student: { $in: studentIds } } },
    { $group: { _id: '$student', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

  const items = students.map((s) => ({
    ...s.toSafeObject(),
    enrolledCoursesCount: countMap.get(String(s._id)) || 0,
  }));

  return { items, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function setStudentActiveState(studentId, isActive) {
  const student = await User.findOneAndUpdate(
    { _id: studentId, role: ROLES.STUDENT },
    { isActive },
    { new: true }
  );
  if (!student) throw ApiError.notFound('Student not found.');
  return student;
}

export async function listPayments({ page = 1, limit = 20, status }) {
  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Payment.find(filter)
      .populate('student', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function listAdminCourses({ page = 1, limit = 20 }) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Course.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Course.countDocuments(),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}
