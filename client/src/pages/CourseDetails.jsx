import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  Users,
  Clock,
  BarChart3,
  Globe,
  PlayCircle,
  Lock,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { courseService } from '../services/course.service.js';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { RatingStars } from '../components/common/RatingStars.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { PurchaseFlow } from '../features/payment/PurchaseFlow.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { ROLES } from '../constants/index.js';
import { formatCurrency, formatDuration } from '../utils/formatters.js';
import { getYouTubeEmbedUrl } from '../utils/video.js';
import { extractErrorMessage } from '../services/api.js';

export function CourseDetails() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openModuleIds, setOpenModuleIds] = useState(new Set());
  const [showPurchase, setShowPurchase] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);

  function load() {
    setIsLoading(true);
    setError(null);
    courseService
      .getById(courseId)
      .then((res) => {
        setData(res);
        setOpenModuleIds(new Set(res.curriculum.slice(0, 1).map((m) => m._id)));
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  if (isLoading) return <Loader fullScreen />;
  if (error) return <div className="container-page py-16"><ErrorState description={error} onRetry={load} /></div>;
  if (!data) return null;

  const { course, curriculum, isEnrolled } = data;
  const totalLessons = curriculum.reduce((sum, m) => sum + m.lessons.length, 0);

  function toggleModule(id) {
    setOpenModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleBuyClick() {
    if (!user) {
      toast('Please log in to purchase this course', { icon: '🔒' });
      navigate('/login', { state: { from: { pathname: `/courses/${courseId}` } } });
      return;
    }
    if (user.role !== ROLES.STUDENT) {
      toast.error('Only student accounts can purchase courses.');
      return;
    }
    setShowPurchase(true);
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-navy-100 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-page relative grid grid-cols-1 gap-10 py-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-200 ring-1 ring-inset ring-white/10">
              {course.category}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{course.title}</h1>
            <p className="mt-3 max-w-2xl text-navy-300">{course.shortDescription}</p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-navy-300">
              <RatingStars rating={course.rating} count={course.ratingCount} />
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" /> {course.studentsCount.toLocaleString()} students
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> {formatDuration(course.duration)}
              </span>
              <span className="flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4" /> {course.level}
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4" /> {course.language}
              </span>
            </div>

            <p className="mt-4 text-sm text-navy-400">
              Created by <span className="font-medium text-white">{course.instructor?.name}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="container-page grid grid-cols-1 gap-10 py-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          {/* What you'll learn */}
          {course.learningObjectives?.length ? (
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-navy-900">What you&apos;ll learn</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {course.learningObjectives.map((obj) => (
                  <div key={obj} className="flex items-start gap-2 text-sm text-navy-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {obj}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Curriculum */}
          <div>
            <h2 className="text-lg font-bold text-navy-900">Course Curriculum</h2>
            <p className="mt-1 text-sm text-navy-500">
              {curriculum.length} modules · {totalLessons} lessons · {formatDuration(course.duration)} total
            </p>

            <div className="mt-4 divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
              {curriculum.map((mod, idx) => {
                const isOpen = openModuleIds.has(mod._id);
                return (
                  <div key={mod._id}>
                    <button
                      type="button"
                      onClick={() => toggleModule(mod._id)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          Module {idx + 1}: {mod.title}
                        </p>
                        <p className="text-xs text-navy-400">{mod.lessons.length} lessons</p>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-navy-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen ? (
                      <div className="bg-navy-50/50">
                        {mod.lessons.map((lesson) => {
                          const locked = lesson.locked && !isEnrolled;
                          return (
                            <button
                              type="button"
                              key={lesson._id}
                              onClick={() => {
                                if (lesson.isPreview) setPreviewLesson(lesson);
                                else if (isEnrolled) navigate(`/learn/${course._id}?lesson=${lesson._id}`);
                              }}
                              disabled={locked}
                              className="flex w-full items-center justify-between px-5 py-3 text-left text-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
                            >
                              <span className="flex items-center gap-2.5 text-navy-700">
                                {locked ? (
                                  <Lock className="h-4 w-4 text-navy-400" />
                                ) : (
                                  <PlayCircle className="h-4 w-4 text-accent-500" />
                                )}
                                {lesson.title}
                                {lesson.isPreview ? (
                                  <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-semibold text-accent-700">
                                    PREVIEW
                                  </span>
                                ) : null}
                              </span>
                              {lesson.duration ? (
                                <span className="text-xs text-navy-400">{formatDuration(lesson.duration)}</span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Requirements */}
          {course.requirements?.length ? (
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-navy-900">Requirements</h2>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-navy-600">
                {course.requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Description */}
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-navy-900">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy-600">{course.description}</p>
          </div>

          {/* Instructor */}
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-navy-900">Instructor</h2>
            <div className="mt-4 flex items-center gap-4">
              <img
                src={course.instructor?.avatar || 'https://picsum.photos/seed/instructor/80'}
                alt={course.instructor?.name}
                className="h-16 w-16 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold text-navy-900">{course.instructor?.name}</p>
                <p className="mt-1 text-sm text-navy-500">{course.instructor?.bio}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-elevated">
            <img src={course.thumbnail} alt={course.title} className="aspect-video w-full object-cover" />
            <div className="p-6">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-navy-900">{formatCurrency(course.price)}</span>
                {course.originalPrice > course.price ? (
                  <>
                    <span className="text-sm text-navy-400 line-through">{formatCurrency(course.originalPrice)}</span>
                    <span className="text-sm font-semibold text-emerald-600">{course.discountPercent}% off</span>
                  </>
                ) : null}
              </div>

              {isEnrolled ? (
                <Link
                  to={`/learn/${course._id}`}
                  className="mt-5 flex w-full items-center justify-center rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Continue Learning
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleBuyClick}
                  className="mt-5 flex w-full items-center justify-center rounded-lg bg-accent-600 py-3 text-sm font-semibold text-white shadow-glow-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-700"
                >
                  Buy Now
                </button>
              )}

              <div className="mt-6 space-y-2.5 text-sm text-navy-600">
                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-navy-400" /> {formatDuration(course.duration)} of content</p>
                <p className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-navy-400" /> {course.level} level</p>
                <p className="flex items-center gap-2"><Globe className="h-4 w-4 text-navy-400" /> {course.language}</p>
                <p className="flex items-center gap-2"><Star className="h-4 w-4 text-navy-400" /> Lifetime access</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PurchaseFlow
        course={course}
        isOpen={showPurchase}
        onClose={() => setShowPurchase(false)}
        onSuccess={() => load()}
      />

      <Modal
        isOpen={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={previewLesson?.title}
        maxWidth="max-w-2xl"
      >
        {previewLesson ? (
          <div>
            {previewLesson.videoUrl ? (
              getYouTubeEmbedUrl(previewLesson.videoUrl) ? (
                <iframe
                  src={getYouTubeEmbedUrl(previewLesson.videoUrl)}
                  title={previewLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="aspect-video w-full rounded-lg bg-black"
                />
              ) : (
                // eslint-disable-next-line jsx-a11y/media-has-caption
                <video src={previewLesson.videoUrl} controls className="aspect-video w-full rounded-lg bg-black" />
              )
            ) : null}
            {previewLesson.content ? (
              <p className="mt-4 text-sm text-navy-600">{previewLesson.content}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
