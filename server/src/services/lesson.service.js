import { Lesson, Module, Course } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

async function recalcCourseDuration(courseId) {
  const lessons = await Lesson.find({ course: courseId }).select('duration');
  const total = lessons.reduce((sum, l) => sum + (l.duration || 0), 0);
  await Course.findByIdAndUpdate(courseId, { duration: total });
}

export async function createLesson(moduleId, payload) {
  const mod = await Module.findById(moduleId);
  if (!mod) throw ApiError.notFound('Module not found.');

  let order = payload.order;
  if (order === undefined) {
    const count = await Lesson.countDocuments({ module: moduleId });
    order = count;
  }

  const lesson = await Lesson.create({ ...payload, order, module: moduleId, course: mod.course });
  await recalcCourseDuration(mod.course);
  return lesson;
}

export async function updateLesson(id, payload) {
  const lesson = await Lesson.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!lesson) throw ApiError.notFound('Lesson not found.');
  if (payload.duration !== undefined) await recalcCourseDuration(lesson.course);
  return lesson;
}

export async function deleteLesson(id) {
  const lesson = await Lesson.findById(id);
  if (!lesson) throw ApiError.notFound('Lesson not found.');
  await lesson.deleteOne();
  await recalcCourseDuration(lesson.course);
}

export async function reorderLessons(moduleId, orderedIds) {
  const mod = await Module.findById(moduleId);
  if (!mod) throw ApiError.notFound('Module not found.');

  const ops = orderedIds.map((id, index) => ({
    updateOne: { filter: { _id: id, module: moduleId }, update: { order: index } },
  }));
  if (ops.length) await Lesson.bulkWrite(ops);
  return Lesson.find({ module: moduleId }).sort({ order: 1 });
}

export async function getLessonForLearning(lessonId) {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) throw ApiError.notFound('Lesson not found.');
  return lesson;
}
