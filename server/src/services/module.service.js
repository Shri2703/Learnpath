import { Module, Lesson, Course } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

async function assertCourseExists(courseId) {
  const course = await Course.findById(courseId);
  if (!course) throw ApiError.notFound('Course not found.');
  return course;
}

export async function createModule(courseId, payload) {
  await assertCourseExists(courseId);

  let order = payload.order;
  if (order === undefined) {
    const count = await Module.countDocuments({ course: courseId });
    order = count;
  }

  return Module.create({ ...payload, order, course: courseId });
}

export async function updateModule(id, payload) {
  const mod = await Module.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!mod) throw ApiError.notFound('Module not found.');
  return mod;
}

export async function deleteModule(id) {
  const mod = await Module.findById(id);
  if (!mod) throw ApiError.notFound('Module not found.');
  await Lesson.deleteMany({ module: id });
  await mod.deleteOne();
}

export async function reorderModules(courseId, orderedIds) {
  await assertCourseExists(courseId);
  const ops = orderedIds.map((id, index) => ({
    updateOne: { filter: { _id: id, course: courseId }, update: { order: index } },
  }));
  if (ops.length) await Module.bulkWrite(ops);
  return Module.find({ course: courseId }).sort({ order: 1 });
}
