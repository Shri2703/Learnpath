import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/admin.service.js';
import { Loader } from '../../components/common/Loader.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { formatDate } from '../../utils/formatters.js';
import { extractErrorMessage } from '../../services/api.js';

export function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  function load() {
    setIsLoading(true);
    setError(null);
    adminService
      .students({ search: debouncedSearch || undefined, limit: 50 })
      .then((res) => setStudents(res.items))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, [debouncedSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleStatus(student) {
    try {
      const updated = await adminService.setStudentStatus(student.id, !student.isActive);
      setStudents((prev) => prev.map((s) => (s.id === student.id ? { ...s, ...updated } : s)));
      toast.success(updated.isActive ? 'Student activated' : 'Student deactivated');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Students</h1>
      <p className="mt-1 text-navy-500">View and manage registered students.</p>

      <div className="relative mt-6 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-navy-200 py-2.5 pl-9 pr-3 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
        />
      </div>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : error ? (
          <ErrorState description={error} onRetry={load} />
        ) : students.length === 0 ? (
          <EmptyState title="No students found" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy-100 bg-navy-50/60 text-xs uppercase tracking-wide text-navy-400">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Enrolled Courses</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium text-navy-800">{s.name}</td>
                    <td className="px-4 py-3 text-navy-600">{s.email}</td>
                    <td className="px-4 py-3 text-navy-600">{formatDate(s.createdAt)}</td>
                    <td className="px-4 py-3 text-navy-600">{s.enrolledCoursesCount}</td>
                    <td className="px-4 py-3">
                      <Badge variant={s.isActive ? 'success' : 'danger'}>{s.isActive ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(s)}
                        className="rounded-lg border border-navy-200 px-3 py-1.5 text-xs font-medium text-navy-600 transition hover:bg-navy-50"
                      >
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
