import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/admin.service.js';
import { courseService } from '../../services/course.service.js';
import { Loader } from '../../components/common/Loader.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { extractErrorMessage } from '../../services/api.js';

export function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function load() {
    setIsLoading(true);
    setError(null);
    adminService
      .courses()
      .then((res) => setCourses(res.items))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, []);

  async function togglePublish(course) {
    try {
      const updated = await courseService.setPublish(course._id, !course.isPublished);
      setCourses((prev) => prev.map((c) => (c._id === course._id ? updated : c)));
      toast.success(updated.isPublished ? 'Course published' : 'Course unpublished');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await courseService.remove(deleteTarget._id);
      setCourses((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      toast.success('Course deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Courses</h1>
          <p className="mt-1 text-navy-500">Manage your course catalog and curriculum.</p>
        </div>
        <Link
          to="/admin/courses/create"
          className="flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" /> Create Course
        </Link>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : error ? (
          <ErrorState description={error} onRetry={load} />
        ) : courses.length === 0 ? (
          <EmptyState title="No courses yet" description="Create your first course to get started." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy-100 bg-navy-50/60 text-xs uppercase tracking-wide text-navy-400">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Students</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={course.thumbnail} alt={course.title} className="h-10 w-16 rounded-md object-cover" />
                        <span className="max-w-xs truncate font-medium text-navy-800">{course.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-navy-600">{course.category}</td>
                    <td className="px-4 py-3 text-navy-600">{formatCurrency(course.price)}</td>
                    <td className="px-4 py-3 text-navy-600">{course.studentsCount}</td>
                    <td className="px-4 py-3">
                      <Badge variant={course.isPublished ? 'success' : 'warning'}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          title={course.isPublished ? 'Unpublish' : 'Publish'}
                          onClick={() => togglePublish(course)}
                          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50"
                        >
                          {course.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <Link
                          to={`/admin/courses/${course._id}/edit`}
                          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => setDeleteTarget(course)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete course?"
        description={`This will permanently delete "${deleteTarget?.title}" and its curriculum. This cannot be undone.`}
        confirmLabel="Delete"
        danger
        isLoading={isDeleting}
      />
    </div>
  );
}
