import { Course, Module, Lesson, Enrollment } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { slugify } from '../utils/slugify.js';
import { ROLES } from '../constants/index.js';

async function uniqueSlug(title, excludeId = null) {
  const base = slugify(title);
  let slug = base;
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Course.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createCourse(payload, adminId) {
  const slug = await uniqueSlug(payload.title);
  const course = await Course.create({ ...payload, slug, createdBy: adminId });
  return course;
}

export async function updateCourse(id, payload) {
  const course = await Course.findById(id);
  if (!course) throw ApiError.notFound('Course not found.');

  if (payload.title && payload.title !== course.title) {
    payload.slug = await uniqueSlug(payload.title, id);
  }

  Object.assign(course, payload);
  await course.save();
  return course;
}

export async function deleteCourse(id) {
  const course = await Course.findById(id);
  if (!course) throw ApiError.notFound('Course not found.');

  const enrollmentCount = await Enrollment.countDocuments({ course: id });
  if (enrollmentCount > 0) {
    throw ApiError.badRequest('Cannot delete a course that has active enrollments. Unpublish it instead.');
  }

  const modules = await Module.find({ course: id }).select('_id');
  await Lesson.deleteMany({ module: { $in: modules.map((m) => m._id) } });
  await Module.deleteMany({ course: id });
  await course.deleteOne();
}

export async function setPublishState(id, isPublished) {
  const course = await Course.findByIdAndUpdate(id, { isPublished }, { new: true });
  if (!course) throw ApiError.notFound('Course not found.');
  return course;
}

export async function listCourses(query, { includeUnpublished = false } = {}) {
  const { search, category, level, minPrice, maxPrice, rating, sort, page, limit } = query;

  const filter = includeUnpublished ? {} : { isPublished: true };
  if (search) filter.$text = { $search: search };
  if (category) filter.category = category;
  if (level) filter.level = level;
  if (rating) filter.rating = { $gte: rating };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    popular: { studentsCount: -1 },
  };
  const sortSpec = sortMap[sort] || sortMap.newest;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Course.find(filter).sort(sortSpec).skip(skip).limit(limit),
    Course.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getCourseCurriculum(courseId) {
  const modules = await Module.find({ course: courseId }).sort({ order: 1 }).lean();
  const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 }).lean();

  return modules.map((mod) => ({
    ...mod,
    lessons: lessons.filter((l) => String(l.module) === String(mod._id)),
  }));
}

// Returns the course, its curriculum (with lesson content stripped for
// non-preview lessons when the requester is not enrolled/admin), and the
// requester's enrollment status.
export async function getCourseDetails(idOrSlug, requestUser) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const course = await Course.findOne(isObjectId ? { _id: idOrSlug } : { slug: idOrSlug });
  if (!course) throw ApiError.notFound('Course not found.');

  if (!course.isPublished && (!requestUser || requestUser.role !== ROLES.ADMIN)) {
    throw ApiError.notFound('Course not found.');
  }

  const curriculum = await getCourseCurriculum(course._id);

  let isEnrolled = false;
  if (requestUser && requestUser.role === ROLES.STUDENT) {
    isEnrolled = await Enrollment.exists({ student: requestUser._id, course: course._id });
  }
  const isAdmin = requestUser?.role === ROLES.ADMIN;
  const hasFullAccess = isEnrolled || isAdmin;

  const safeCurriculum = curriculum.map((mod) => ({
    ...mod,
    lessons: mod.lessons.map((lesson) => {
      if (hasFullAccess || lesson.isPreview) return lesson;
      const { videoUrl, content, resources, ...rest } = lesson;
      return { ...rest, locked: true };
    }),
  }));

  return { course, curriculum: safeCurriculum, isEnrolled: Boolean(isEnrolled) };
}
