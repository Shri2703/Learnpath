import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { courseService } from '../../services/course.service.js';
import { CurriculumEditor } from '../../features/admin/CurriculumEditor.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { COURSE_CATEGORIES, COURSE_LEVELS, COURSE_LANGUAGES } from '../../constants/index.js';
import { extractErrorMessage } from '../../services/api.js';

const emptyForm = {
  title: '',
  shortDescription: '',
  description: '',
  thumbnail: '',
  category: COURSE_CATEGORIES[0],
  level: 'BEGINNER',
  language: 'English',
  price: '',
  originalPrice: '',
  instructorName: '',
  instructorBio: '',
  instructorAvatar: '',
  learningObjectives: '',
  requirements: '',
};

export function AdminCourseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [courseId, setCourseId] = useState(id || null);

  useEffect(() => {
    if (!isEdit) return;
    courseService
      .getById(id)
      .then(({ course }) => {
        setForm({
          title: course.title,
          shortDescription: course.shortDescription,
          description: course.description,
          thumbnail: course.thumbnail,
          category: course.category,
          level: course.level,
          language: course.language,
          price: course.price,
          originalPrice: course.originalPrice,
          instructorName: course.instructor?.name || '',
          instructorBio: course.instructor?.bio || '',
          instructorAvatar: course.instructor?.avatar || '',
          learningObjectives: (course.learningObjectives || []).join('\n'),
          requirements: (course.requirements || []).join('\n'),
        });
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, [id, isEdit]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function buildPayload() {
    return {
      title: form.title,
      shortDescription: form.shortDescription,
      description: form.description,
      thumbnail: form.thumbnail,
      category: form.category,
      level: form.level,
      language: form.language,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      instructor: {
        name: form.instructorName,
        bio: form.instructorBio,
        avatar: form.instructorAvatar,
      },
      learningObjectives: form.learningObjectives.split('\n').map((s) => s.trim()).filter(Boolean),
      requirements: form.requirements.split('\n').map((s) => s.trim()).filter(Boolean),
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = buildPayload();
      if (isEdit) {
        await courseService.update(courseId, payload);
        toast.success('Course updated');
      } else {
        const created = await courseService.create(payload);
        toast.success('Course created. Now add your curriculum below.');
        setCourseId(created._id);
        navigate(`/admin/courses/${created._id}/edit`, { replace: true });
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">{isEdit ? 'Edit Course' : 'Create Course'}</h1>
      <p className="mt-1 text-navy-500">
        {isEdit ? 'Update course details and manage curriculum.' : 'Fill in the details to create a new course.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" span2>
            <input required value={form.title} onChange={(e) => updateField('title', e.target.value)} className={inputCls} />
          </Field>

          <Field label="Thumbnail URL" span2>
            <input
              required
              value={form.thumbnail}
              onChange={(e) => updateField('thumbnail', e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </Field>

          <Field label="Short Description" span2>
            <input
              required
              value={form.shortDescription}
              onChange={(e) => updateField('shortDescription', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Full Description" span2>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Category">
            <select value={form.category} onChange={(e) => updateField('category', e.target.value)} className={inputCls}>
              {COURSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Level">
            <select value={form.level} onChange={(e) => updateField('level', e.target.value)} className={inputCls}>
              {COURSE_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </Field>

          <Field label="Language">
            <select value={form.language} onChange={(e) => updateField('language', e.target.value)} className={inputCls}>
              {COURSE_LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </Field>

          <Field label="Price (₹)">
            <input required type="number" min="0" value={form.price} onChange={(e) => updateField('price', e.target.value)} className={inputCls} />
          </Field>

          <Field label="Original Price (₹)">
            <input
              required
              type="number"
              min="0"
              value={form.originalPrice}
              onChange={(e) => updateField('originalPrice', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Instructor Name">
            <input
              required
              value={form.instructorName}
              onChange={(e) => updateField('instructorName', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Instructor Avatar URL">
            <input
              value={form.instructorAvatar}
              onChange={(e) => updateField('instructorAvatar', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Instructor Bio" span2>
            <input value={form.instructorBio} onChange={(e) => updateField('instructorBio', e.target.value)} className={inputCls} />
          </Field>

          <Field label="Learning Objectives (one per line)" span2>
            <textarea
              rows={3}
              value={form.learningObjectives}
              onChange={(e) => updateField('learningObjectives', e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Requirements (one per line)" span2>
            <textarea
              rows={3}
              value={form.requirements}
              onChange={(e) => updateField('requirements', e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-70"
        >
          {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Course'}
        </button>
      </form>

      {isEdit && courseId ? (
        <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
          <CurriculumEditor courseId={courseId} />
        </div>
      ) : null}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500';

function Field({ label, children, span2 }) {
  return (
    <div className={span2 ? 'sm:col-span-2' : ''}>
      <label className="mb-1.5 block text-sm font-medium text-navy-700">{label}</label>
      {children}
    </div>
  );
}
