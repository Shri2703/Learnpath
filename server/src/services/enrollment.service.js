import { Enrollment, Lesson, Module, Course } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

export async function listMyEnrollments(studentId) {
  const enrollments = await Enrollment.find({ student: studentId })
    .populate('course')
    .sort({ enrolledAt: -1 });
  return enrollments;
}

export async function getEnrollmentForCourse(studentId, courseId) {
  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId }).populate(
    'course'
  );
  if (!enrollment) throw ApiError.forbidden('You are not enrolled in this course.');
  return enrollment;
}

export async function updateProgress(studentId, courseId, lessonId, completed) {
  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (!enrollment) throw ApiError.forbidden('You are not enrolled in this course.');

  const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
  if (!lesson) throw ApiError.notFound('Lesson not found in this course.');

  const already = enrollment.completedLessons.some((l) => String(l) === String(lessonId));

  if (completed && !already) {
    enrollment.completedLessons.push(lessonId);
  } else if (!completed && already) {
    enrollment.completedLessons = enrollment.completedLessons.filter(
      (l) => String(l) !== String(lessonId)
    );
  }

  const totalLessons = await Lesson.countDocuments({ course: courseId });
  const progress = totalLessons > 0
    ? Math.round((enrollment.completedLessons.length / totalLessons) * 100)
    : 0;

  enrollment.progress = progress;
  enrollment.completed = progress === 100;
  enrollment.completedAt = enrollment.completed ? new Date() : null;

  await enrollment.save();
  return enrollment;
}

export async function getCourseLearningData(studentId, courseId) {
  const course = await Course.findById(courseId);
  if (!course) throw ApiError.notFound('Course not found.');

  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (!enrollment) throw ApiError.forbidden('You must purchase this course to access its content.');

  const modules = await Module.find({ course: courseId }).sort({ order: 1 }).lean();
  const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 }).lean();

  const curriculum = modules.map((mod) => ({
    ...mod,
    lessons: lessons.filter((l) => String(l.module) === String(mod._id)),
  }));

  return { course, curriculum, enrollment };
}
