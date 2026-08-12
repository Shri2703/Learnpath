import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Lock, PlayCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { courseService } from '../../services/course.service.js';
import { ModuleFormModal } from './ModuleFormModal.jsx';
import { LessonFormModal } from './LessonFormModal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { extractErrorMessage } from '../../services/api.js';
import { formatDuration } from '../../utils/formatters.js';

export function CurriculumEditor({ courseId }) {
  const [curriculum, setCurriculum] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [moduleModal, setModuleModal] = useState({ open: false, module: null });
  const [lessonModal, setLessonModal] = useState({ open: false, moduleId: null, lesson: null });
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'module'|'lesson', id, moduleId }
  const [isSaving, setIsSaving] = useState(false);

  function load() {
    setIsLoading(true);
    courseService
      .getById(courseId)
      .then((res) => setCurriculum(res.curriculum))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleModuleSubmit(values) {
    setIsSaving(true);
    try {
      if (moduleModal.module) {
        await courseService.updateModule(moduleModal.module._id, values);
        toast.success('Module updated');
      } else {
        await courseService.createModule(courseId, values);
        toast.success('Module added');
      }
      setModuleModal({ open: false, module: null });
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLessonSubmit(values) {
    setIsSaving(true);
    try {
      if (lessonModal.lesson) {
        await courseService.updateLesson(lessonModal.lesson._id, values);
        toast.success('Lesson updated');
      } else {
        await courseService.createLesson(lessonModal.moduleId, values);
        toast.success('Lesson added');
      }
      setLessonModal({ open: false, moduleId: null, lesson: null });
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsSaving(true);
    try {
      if (deleteTarget.type === 'module') {
        await courseService.deleteModule(deleteTarget.id);
        toast.success('Module deleted');
      } else {
        await courseService.deleteLesson(deleteTarget.id);
        toast.success('Lesson deleted');
      }
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function moveModule(index, direction) {
    const next = [...curriculum];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setCurriculum(next);
    try {
      await courseService.reorderModules(courseId, next.map((m) => m._id));
    } catch (err) {
      toast.error(extractErrorMessage(err));
      load();
    }
  }

  async function moveLesson(moduleId, index, direction) {
    const modIdx = curriculum.findIndex((m) => m._id === moduleId);
    const lessons = [...curriculum[modIdx].lessons];
    const target = index + direction;
    if (target < 0 || target >= lessons.length) return;
    [lessons[index], lessons[target]] = [lessons[target], lessons[index]];
    const next = [...curriculum];
    next[modIdx] = { ...next[modIdx], lessons };
    setCurriculum(next);
    try {
      await courseService.reorderLessons(moduleId, lessons.map((l) => l._id));
    } catch (err) {
      toast.error(extractErrorMessage(err));
      load();
    }
  }

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-navy-900">Curriculum</h2>
        <button
          type="button"
          onClick={() => setModuleModal({ open: true, module: null })}
          className="flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
        >
          <Plus className="h-3.5 w-3.5" /> Add Module
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {curriculum.length === 0 ? (
          <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-400">
            No modules yet. Add your first module to start building the curriculum.
          </p>
        ) : (
          curriculum.map((mod, mIdx) => (
            <div key={mod._id} className="overflow-hidden rounded-xl border border-navy-100">
              <div className="flex items-center justify-between bg-navy-50/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    Module {mIdx + 1}: {mod.title}
                  </p>
                  {mod.description ? <p className="text-xs text-navy-400">{mod.description}</p> : null}
                </div>
                <div className="flex items-center gap-1">
                  <IconBtn onClick={() => moveModule(mIdx, -1)} disabled={mIdx === 0}><ChevronUp className="h-4 w-4" /></IconBtn>
                  <IconBtn onClick={() => moveModule(mIdx, 1)} disabled={mIdx === curriculum.length - 1}><ChevronDown className="h-4 w-4" /></IconBtn>
                  <IconBtn onClick={() => setModuleModal({ open: true, module: mod })}><Pencil className="h-4 w-4" /></IconBtn>
                  <IconBtn danger onClick={() => setDeleteTarget({ type: 'module', id: mod._id })}><Trash2 className="h-4 w-4" /></IconBtn>
                </div>
              </div>

              <div className="divide-y divide-navy-100">
                {mod.lessons.map((lesson, lIdx) => (
                  <div key={lesson._id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <div className="flex items-center gap-2.5">
                      {lesson.isPreview ? (
                        <PlayCircle className="h-4 w-4 text-accent-500" />
                      ) : (
                        <Lock className="h-4 w-4 text-navy-300" />
                      )}
                      <span className="text-navy-700">{lesson.title}</span>
                      {lesson.duration ? (
                        <span className="text-xs text-navy-400">{formatDuration(lesson.duration)}</span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1">
                      <IconBtn onClick={() => moveLesson(mod._id, lIdx, -1)} disabled={lIdx === 0}><ChevronUp className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn onClick={() => moveLesson(mod._id, lIdx, 1)} disabled={lIdx === mod.lessons.length - 1}><ChevronDown className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn onClick={() => setLessonModal({ open: true, moduleId: mod._id, lesson })}><Pencil className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn danger onClick={() => setDeleteTarget({ type: 'lesson', id: lesson._id })}><Trash2 className="h-3.5 w-3.5" /></IconBtn>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setLessonModal({ open: true, moduleId: mod._id, lesson: null })}
                  className="flex w-full items-center gap-1.5 px-4 py-2.5 text-left text-xs font-semibold text-accent-600 hover:bg-accent-50/50"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Lesson
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ModuleFormModal
        isOpen={moduleModal.open}
        onClose={() => setModuleModal({ open: false, module: null })}
        onSubmit={handleModuleSubmit}
        initialValues={moduleModal.module}
        isSaving={isSaving}
      />

      <LessonFormModal
        isOpen={lessonModal.open}
        onClose={() => setLessonModal({ open: false, moduleId: null, lesson: null })}
        onSubmit={handleLessonSubmit}
        initialValues={lessonModal.lesson}
        isSaving={isSaving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleteTarget?.type}?`}
        description="This action cannot be undone."
        confirmLabel="Delete"
        danger
        isLoading={isSaving}
      />
    </div>
  );
}

function IconBtn({ children, onClick, disabled, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-1.5 transition disabled:opacity-30 ${
        danger ? 'text-red-500 hover:bg-red-50' : 'text-navy-500 hover:bg-navy-100'
      }`}
    >
      {children}
    </button>
  );
}
