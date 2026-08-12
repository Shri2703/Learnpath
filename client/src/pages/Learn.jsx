import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  FileText,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { enrollmentService } from '../services/enrollment.service.js';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { ProgressBar } from '../components/common/ProgressBar.jsx';
import { extractErrorMessage } from '../services/api.js';
import { getYouTubeEmbedUrl } from '../utils/video.js';

export function Learn() {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(searchParams.get('lesson'));
  const [openModuleIds, setOpenModuleIds] = useState(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  function load() {
    setIsLoading(true);
    setError(null);
    enrollmentService
      .getLearningData(courseId)
      .then((res) => {
        setData(res);
        setOpenModuleIds(new Set(res.curriculum.map((m) => m._id)));
        const firstLesson = res.curriculum[0]?.lessons[0];
        setActiveLessonId((prev) => prev || firstLesson?._id || null);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const flatLessons = useMemo(() => {
    if (!data) return [];
    return data.curriculum.flatMap((m) => m.lessons);
  }, [data]);

  const activeLesson = flatLessons.find((l) => l._id === activeLessonId) || flatLessons[0];
  const activeIndex = flatLessons.findIndex((l) => l._id === activeLesson?._id);
  const prevLesson = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < flatLessons.length - 1 ? flatLessons[activeIndex + 1] : null;

  function selectLesson(lessonId) {
    setActiveLessonId(lessonId);
    setSidebarOpen(false);
    setSearchParams({ lesson: lessonId }, { replace: true });
  }

  function toggleModule(id) {
    setOpenModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const isCompleted = (lessonId) =>
    data?.enrollment.completedLessons?.some((id) => id === lessonId || id?._id === lessonId);

  async function markComplete(completed = true) {
    if (!activeLesson) return;
    setUpdating(true);
    try {
      const enrollment = await enrollmentService.updateProgress(courseId, activeLesson._id, completed);
      setData((prev) => ({ ...prev, enrollment }));
      if (completed) toast.success('Lesson marked as complete');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  }

  if (isLoading) return <Loader fullScreen />;
  if (error) return <div className="container-page py-16"><ErrorState description={error} onRetry={load} /></div>;
  if (!data) return null;

  const { course, curriculum, enrollment } = data;

  return (
    <div className="flex min-h-screen flex-col bg-navy-50">
      {/* Top bar */}
      <header className="flex h-16 items-center justify-between border-b border-navy-100 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => navigate(`/courses/${course._id}`)} className="text-navy-500 hover:text-navy-800">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="truncate text-sm font-semibold text-navy-900 sm:text-base">{course.title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden w-40 sm:block">
            <ProgressBar value={enrollment.progress} showLabel />
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            className="rounded-lg border border-navy-200 p-2 text-navy-600 lg:hidden"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar curriculum */}
        <aside
          className={`fixed inset-y-16 left-0 z-30 w-80 overflow-y-auto border-r border-navy-100 bg-white transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="divide-y divide-navy-100">
            {curriculum.map((mod, mIdx) => {
              const isOpen = openModuleIds.has(mod._id);
              return (
                <div key={mod._id}>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod._id)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left"
                  >
                    <p className="text-sm font-semibold text-navy-900">
                      Module {mIdx + 1}: {mod.title}
                    </p>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-navy-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen ? (
                    <div className="pb-2">
                      {mod.lessons.map((lesson) => {
                        const active = lesson._id === activeLesson?._id;
                        const done = isCompleted(lesson._id);
                        return (
                          <button
                            type="button"
                            key={lesson._id}
                            onClick={() => selectLesson(lesson._id)}
                            className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm transition ${
                              active ? 'bg-accent-50 font-medium text-accent-700' : 'text-navy-600 hover:bg-navy-50'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-navy-300" />
                            )}
                            <span className="line-clamp-2">{lesson.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </aside>

        {sidebarOpen ? (
          <div className="fixed inset-0 top-16 z-20 bg-navy-950/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        ) : null}

        {/* Lesson content */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeLesson ? (
            <div className="mx-auto max-w-3xl">
              <h2 className="text-xl font-bold text-navy-900">{activeLesson.title}</h2>
              {activeLesson.description ? <p className="mt-1 text-sm text-navy-500">{activeLesson.description}</p> : null}

              {activeLesson.videoUrl ? (
                getYouTubeEmbedUrl(activeLesson.videoUrl) ? (
                  <iframe
                    key={activeLesson._id}
                    src={getYouTubeEmbedUrl(activeLesson.videoUrl)}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="mt-5 aspect-video w-full rounded-2xl bg-black shadow-card"
                  />
                ) : (
                  // eslint-disable-next-line jsx-a11y/media-has-caption
                  <video
                    key={activeLesson._id}
                    src={activeLesson.videoUrl}
                    controls
                    className="mt-5 aspect-video w-full rounded-2xl bg-black shadow-card"
                  />
                )
              ) : null}

              {activeLesson.content ? (
                <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-navy-700">{activeLesson.content}</p>
                </div>
              ) : null}

              {activeLesson.resources?.length ? (
                <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <FileText className="h-4 w-4" /> Resources
                  </h3>
                  <div className="mt-3 space-y-2">
                    {activeLesson.resources.map((res) => (
                      <a
                        key={res.url}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-sm text-accent-600 hover:text-accent-700"
                      >
                        <Download className="h-3.5 w-3.5" /> {res.title}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && selectLesson(prevLesson._id)}
                    className="flex items-center gap-1 rounded-lg border border-navy-200 px-4 py-2.5 text-sm font-medium text-navy-600 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>
                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && selectLesson(nextLesson._id)}
                    className="flex items-center gap-1 rounded-lg border border-navy-200 px-4 py-2.5 text-sm font-medium text-navy-600 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={updating}
                  onClick={() => markComplete(!isCompleted(activeLesson._id))}
                  className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-70 ${
                    isCompleted(activeLesson._id) ? 'bg-navy-400 hover:bg-navy-500' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCompleted(activeLesson._id) ? 'Mark as Incomplete' : 'Mark as Complete'}
                </button>
              </div>

              {enrollment.completed ? (
                <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50 p-6 text-center">
                  <p className="font-semibold text-emerald-700">🎉 You&apos;ve completed this course!</p>
                  <Link to="/dashboard" className="mt-2 inline-block text-sm font-medium text-emerald-700 underline">
                    Back to Dashboard
                  </Link>
                </div>
              ) : null}
            </div>
          ) : (
            <ErrorState title="No lessons available" description="This course doesn't have any published lessons yet." />
          )}
        </main>
      </div>
    </div>
  );
}
